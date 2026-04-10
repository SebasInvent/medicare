import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTriageSessionDto, UpdateTriageSessionDto, AnalyzeTriageDto } from './dto/create-triage.dto';
import { AiAnalysisService } from './ai-analysis.service';
import { RiskClassificationService } from './risk-classification.service';
import { TriageStatus, RiskLevel } from '@prisma/client';

@Injectable()
export class TriageService {
  constructor(
    private prisma: PrismaService,
    private aiAnalysis: AiAnalysisService,
    private riskClassification: RiskClassificationService,
  ) {}

  async create(dto: CreateTriageSessionDto) {
    // Verificar que el paciente existe
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
      include: { giatCertification: true },
    });

    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    // Verificar nivel GIAT mínimo (VERIFICADO) - opcional por ahora
    const giat = patient.giatCertification;
    if (giat && giat.level === 'REGISTRADO') {
      throw new BadRequestException(
        'El paciente debe completar la verificación biométrica antes de iniciar el triage'
      );
    }

    return this.prisma.triageSession.create({
      data: {
        patientId: dto.patientId,
        status: TriageStatus.STARTED,
        responses: dto.responses ? JSON.parse(JSON.stringify(dto.responses)) : [],
        symptoms: dto.symptoms || [],
        voiceTranscript: dto.voiceTranscript,
        startedAt: new Date(),
      },
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            birthDate: true,
            gender: true,
          },
        },
      },
    });
  }

  async findAll(patientId?: string) {
    return this.prisma.triageSession.findMany({
      where: patientId ? { patientId } : undefined,
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        suggestedOrders: true,
        recommendations: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const session = await this.prisma.triageSession.findUnique({
      where: { id },
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            birthDate: true,
            gender: true,
            allergies: true,
            bloodType: true,
          },
        },
        vitalScan: true,
        suggestedOrders: true,
        recommendations: true,
        healthEvent: true,
      },
    });

    if (!session) {
      throw new NotFoundException('Sesión de triage no encontrada');
    }

    return session;
  }

  async update(id: string, dto: UpdateTriageSessionDto) {
    const session = await this.findOne(id);

    if (session.status === 'COMPLETED' || session.status === 'CANCELLED') {
      throw new BadRequestException('No se puede modificar una sesión finalizada');
    }

    // Merge responses si existen
    const existingResponses = (session.responses as any[]) || [];
    const newResponses = dto.responses || [];
    const mergedResponses = [...existingResponses, ...newResponses];

    // Merge symptoms
    const existingSymptoms = session.symptoms || [];
    const newSymptoms = dto.symptoms || [];
    const mergedSymptoms = [...new Set([...existingSymptoms, ...newSymptoms])];

    return this.prisma.triageSession.update({
      where: { id },
      data: {
        responses: mergedResponses,
        symptoms: mergedSymptoms,
        voiceTranscript: dto.voiceTranscript || session.voiceTranscript,
        status: (dto.status as TriageStatus) || TriageStatus.IN_PROGRESS,
      },
    });
  }

  async analyze(dto: AnalyzeTriageDto) {
    const session = await this.findOne(dto.sessionId);

    if (session.status === 'COMPLETED') {
      throw new BadRequestException('Esta sesión ya fue analizada');
    }

    // Obtener historial familiar del paciente
    const familyHistory = await this.prisma.familyHealthHistory.findMany({
      where: { patientId: session.patientId },
      include: { conditions: true },
    });

    // Obtener últimos resultados de laboratorio
    const recentLabs = await this.prisma.labResultImport.findMany({
      where: { patientId: session.patientId },
      include: { results: true },
      orderBy: { collectedAt: 'desc' },
      take: 5,
    });

    // Analizar con IA
    const aiResult = await this.aiAnalysis.analyze({
      symptoms: session.symptoms,
      responses: session.responses as any[],
      voiceTranscript: session.voiceTranscript,
      patientAge: this.calculateAge(session.patient.birthDate),
      patientGender: session.patient.gender,
      allergies: session.patient.allergies,
      familyHistory,
      recentLabs,
      model: dto.aiModel || 'gpt-4',
    });

    // Clasificar riesgo
    const riskResult = this.riskClassification.classify({
      aiAnalysis: aiResult,
      symptoms: session.symptoms,
      vitalScan: session.vitalScan,
    });

    // Actualizar sesión con resultados
    const updatedSession = await this.prisma.triageSession.update({
      where: { id: dto.sessionId },
      data: {
        status: TriageStatus.COMPLETED,
        completedAt: new Date(),
        aiAnalysis: JSON.parse(JSON.stringify(aiResult)),
        aiModel: dto.aiModel || 'gpt-4',
        riskLevel: riskResult.level as RiskLevel,
        urgencyScore: riskResult.score,
        recommendedSpecialty: riskResult.specialty,
        recommendedAction: riskResult.action,
      },
      include: {
        patient: true,
        vitalScan: true,
      },
    });

    // Crear órdenes sugeridas si las hay
    if (aiResult.suggestedOrders && aiResult.suggestedOrders.length > 0) {
      await this.prisma.suggestedOrder.createMany({
        data: aiResult.suggestedOrders.map((order: any) => ({
          triageSessionId: dto.sessionId,
          orderType: order.type,
          code: order.code,
          description: order.description,
          reason: order.reason,
          urgency: order.urgency || 'ROUTINE',
        })),
      });
    }

    // Crear recomendaciones
    if (aiResult.recommendations && aiResult.recommendations.length > 0) {
      await this.prisma.recommendation.createMany({
        data: aiResult.recommendations.map((rec: any) => ({
          patientId: session.patientId,
          triageSessionId: dto.sessionId,
          category: rec.category,
          title: rec.title,
          content: rec.content,
          sourceType: 'triage',
          sourceId: dto.sessionId,
          priority: rec.priority || 5,
        })),
      });
    }

    return {
      session: updatedSession,
      analysis: aiResult,
      risk: riskResult,
    };
  }

  async cancel(id: string) {
    const session = await this.findOne(id);

    if (session.status === 'COMPLETED') {
      throw new BadRequestException('No se puede cancelar una sesión completada');
    }

    return this.prisma.triageSession.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
    });
  }

  async getQuestions() {
    // Preguntas de triage estructuradas
    return {
      categories: [
        {
          id: 'symptoms',
          name: 'Síntomas Actuales',
          questions: [
            {
              id: 'main_symptom',
              text: '¿Cuál es el motivo principal de su consulta?',
              type: 'text',
              required: true,
            },
            {
              id: 'symptom_duration',
              text: '¿Hace cuánto tiempo presenta estos síntomas?',
              type: 'single',
              options: ['Menos de 24 horas', '1-3 días', '4-7 días', '1-2 semanas', 'Más de 2 semanas'],
            },
            {
              id: 'pain_level',
              text: 'Si tiene dolor, ¿qué tan intenso es del 1 al 10?',
              type: 'scale',
              min: 1,
              max: 10,
            },
            {
              id: 'additional_symptoms',
              text: '¿Presenta alguno de estos síntomas adicionales?',
              type: 'multiple',
              options: ['Fiebre', 'Dolor de cabeza', 'Náuseas', 'Mareo', 'Fatiga', 'Dificultad para respirar', 'Ninguno'],
            },
          ],
        },
        {
          id: 'habits',
          name: 'Hábitos de Vida',
          questions: [
            {
              id: 'sleep_quality',
              text: '¿Cómo califica su calidad de sueño?',
              type: 'single',
              options: ['Excelente', 'Buena', 'Regular', 'Mala', 'Muy mala'],
            },
            {
              id: 'exercise_frequency',
              text: '¿Con qué frecuencia hace ejercicio?',
              type: 'single',
              options: ['Diariamente', '3-4 veces/semana', '1-2 veces/semana', 'Ocasionalmente', 'Nunca'],
            },
            {
              id: 'diet_quality',
              text: '¿Cómo describiría su alimentación?',
              type: 'single',
              options: ['Muy saludable', 'Saludable', 'Regular', 'Poco saludable'],
            },
            {
              id: 'water_intake',
              text: '¿Cuántos vasos de agua toma al día?',
              type: 'single',
              options: ['Menos de 4', '4-6', '6-8', 'Más de 8'],
            },
          ],
        },
        {
          id: 'medical_history',
          name: 'Antecedentes Médicos',
          questions: [
            {
              id: 'chronic_conditions',
              text: '¿Tiene alguna condición crónica diagnosticada?',
              type: 'multiple',
              options: ['Diabetes', 'Hipertensión', 'Asma', 'Artritis', 'Enfermedad cardíaca', 'Ninguna'],
            },
            {
              id: 'current_medications',
              text: '¿Está tomando algún medicamento actualmente?',
              type: 'text',
            },
            {
              id: 'allergies',
              text: '¿Tiene alergias conocidas?',
              type: 'text',
            },
            {
              id: 'last_checkup',
              text: '¿Cuándo fue su último chequeo médico?',
              type: 'single',
              options: ['Menos de 6 meses', '6-12 meses', '1-2 años', 'Más de 2 años', 'No recuerdo'],
            },
          ],
        },
        {
          id: 'warning_signs',
          name: 'Señales de Alerta',
          questions: [
            {
              id: 'emergency_symptoms',
              text: '¿Presenta alguno de estos síntomas de emergencia?',
              type: 'multiple',
              options: [
                'Dolor en el pecho',
                'Dificultad severa para respirar',
                'Pérdida de consciencia',
                'Sangrado abundante',
                'Dolor abdominal intenso',
                'Ninguno',
              ],
            },
          ],
        },
      ],
    };
  }

  private calculateAge(birthDate: Date): number {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
}
