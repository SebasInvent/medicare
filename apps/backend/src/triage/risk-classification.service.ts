import { Injectable } from '@nestjs/common';
import { ClassificationInput, ClassificationResult } from './types/triage.types';

export { ClassificationResult };

@Injectable()
export class RiskClassificationService {
  classify(input: ClassificationInput): ClassificationResult {
    let score = 0;
    const reasoning: string[] = [];

    // 1. Evaluar red flags de IA
    if (input.aiAnalysis?.redFlags?.length > 0) {
      score += input.aiAnalysis.redFlags.length * 20;
      reasoning.push(`${input.aiAnalysis.redFlags.length} señal(es) de alerta detectada(s)`);
    }

    // 2. Evaluar condiciones posibles
    if (input.aiAnalysis?.possibleConditions?.length > 0) {
      const highProbConditions = input.aiAnalysis.possibleConditions.filter(
        (c: any) => c.probability > 0.7
      );
      if (highProbConditions.length > 0) {
        score += highProbConditions.length * 15;
        reasoning.push(`${highProbConditions.length} condición(es) con alta probabilidad`);
      }
    }

    // 3. Evaluar signos vitales si hay scanface
    if (input.vitalScan) {
      const vitalAlerts = this.evaluateVitals(input.vitalScan);
      score += vitalAlerts.score;
      reasoning.push(...vitalAlerts.reasons);
    }

    // 4. Evaluar síntomas de emergencia
    const emergencyKeywords = [
      'dolor en el pecho',
      'dificultad para respirar',
      'pérdida de consciencia',
      'sangrado',
      'convulsión',
      'dolor severo',
    ];

    const hasEmergencySymptom = input.symptoms.some(s =>
      emergencyKeywords.some(k => s.toLowerCase().includes(k))
    );

    if (hasEmergencySymptom) {
      score += 40;
      reasoning.push('Síntomas de emergencia reportados');
    }

    // 5. Evaluar si necesita seguimiento
    if (input.aiAnalysis?.followUpNeeded) {
      score += 10;
      reasoning.push('Seguimiento médico recomendado');
    }

    // Normalizar score a 0-100
    score = Math.min(100, score);

    // Determinar nivel de riesgo
    let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    let action: string;
    let specialty: string | undefined;

    if (score >= 80) {
      level = 'CRITICAL';
      action = 'Acudir a urgencias inmediatamente';
      specialty = 'Urgencias';
    } else if (score >= 60) {
      level = 'HIGH';
      action = 'Agendar cita médica en las próximas 24-48 horas';
      specialty = this.determineSpecialty(input);
    } else if (score >= 30) {
      level = 'MEDIUM';
      action = 'Agendar cita médica en la próxima semana';
      specialty = this.determineSpecialty(input);
    } else {
      level = 'LOW';
      action = 'Seguir recomendaciones de bienestar. Consultar si los síntomas persisten';
    }

    return {
      level,
      score,
      specialty,
      action,
      reasoning,
    };
  }

  private evaluateVitals(vitalScan: any): { score: number; reasons: string[] } {
    let score = 0;
    const reasons: string[] = [];

    // Frecuencia cardíaca
    if (vitalScan.heartRate) {
      if (vitalScan.heartRate > 100 || vitalScan.heartRate < 50) {
        score += 15;
        reasons.push(`Frecuencia cardíaca anormal: ${vitalScan.heartRate} BPM`);
      }
    }

    // Saturación de oxígeno
    if (vitalScan.oxygenSaturation) {
      if (vitalScan.oxygenSaturation < 95) {
        score += 20;
        reasons.push(`Saturación de oxígeno baja: ${vitalScan.oxygenSaturation}%`);
      }
      if (vitalScan.oxygenSaturation < 90) {
        score += 30; // Crítico
        reasons.push('Saturación de oxígeno crítica');
      }
    }

    // Presión arterial
    if (vitalScan.bloodPressureSys && vitalScan.bloodPressureDia) {
      const sys = vitalScan.bloodPressureSys;
      const dia = vitalScan.bloodPressureDia;

      if (sys > 140 || dia > 90) {
        score += 15;
        reasons.push(`Presión arterial elevada: ${sys}/${dia} mmHg`);
      }
      if (sys > 180 || dia > 120) {
        score += 25; // Crisis hipertensiva
        reasons.push('Crisis hipertensiva detectada');
      }
      if (sys < 90 || dia < 60) {
        score += 20;
        reasons.push(`Presión arterial baja: ${sys}/${dia} mmHg`);
      }
    }

    // Nivel de estrés
    if (vitalScan.stressLevel && vitalScan.stressLevel > 70) {
      score += 10;
      reasons.push(`Nivel de estrés elevado: ${vitalScan.stressLevel}%`);
    }

    return { score, reasons };
  }

  private determineSpecialty(input: ClassificationInput): string {
    // Basado en las condiciones posibles, determinar especialidad
    const conditions = input.aiAnalysis?.possibleConditions || [];
    const symptoms = input.symptoms.map(s => s.toLowerCase());

    // Mapeo de síntomas/condiciones a especialidades
    const specialtyMap: Record<string, string[]> = {
      'Cardiología': ['corazón', 'pecho', 'palpitaciones', 'presión', 'cardíaco'],
      'Neumología': ['respirar', 'pulmón', 'tos', 'asma', 'respiratorio'],
      'Gastroenterología': ['estómago', 'digestivo', 'náuseas', 'vómito', 'abdominal', 'intestinal'],
      'Neurología': ['cabeza', 'mareo', 'convulsión', 'memoria', 'neurológico'],
      'Endocrinología': ['tiroides', 'diabetes', 'hormonal', 'metabólico'],
      'Dermatología': ['piel', 'erupción', 'picazón', 'dermatológico'],
      'Traumatología': ['hueso', 'articulación', 'fractura', 'dolor muscular'],
      'Psiquiatría': ['ansiedad', 'depresión', 'sueño', 'mental'],
    };

    for (const [specialty, keywords] of Object.entries(specialtyMap)) {
      const hasMatch = symptoms.some(s => keywords.some(k => s.includes(k))) ||
        conditions.some((c: any) => keywords.some(k => c.name?.toLowerCase().includes(k)));
      
      if (hasMatch) {
        return specialty;
      }
    }

    return 'Medicina General';
  }
}
