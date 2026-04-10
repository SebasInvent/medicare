import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AnalysisInput, AnalysisResult } from './types/triage.types';

export { AnalysisResult };

@Injectable()
export class AiAnalysisService {
  private readonly logger = new Logger(AiAnalysisService.name);

  constructor(private configService: ConfigService) {}

  async analyze(input: AnalysisInput): Promise<AnalysisResult> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    
    // Si no hay API key, usar análisis local basado en reglas
    if (!apiKey) {
      this.logger.warn('No OPENAI_API_KEY configured, using rule-based analysis');
      return this.ruleBasedAnalysis(input);
    }

    try {
      return await this.aiPoweredAnalysis(input, apiKey);
    } catch (error) {
      this.logger.error('AI analysis failed, falling back to rule-based', error);
      return this.ruleBasedAnalysis(input);
    }
  }

  private async aiPoweredAnalysis(input: AnalysisInput, apiKey: string): Promise<AnalysisResult> {
    const prompt = this.buildPrompt(input);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: input.model === 'gpt-4' ? 'gpt-4-turbo-preview' : 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Eres un asistente médico de triage. Tu rol es analizar síntomas y respuestas de pacientes para:
1. Identificar posibles condiciones médicas
2. Sugerir exámenes o procedimientos necesarios
3. Generar recomendaciones de salud personalizadas
4. Detectar señales de alerta (red flags)

IMPORTANTE: 
- NO diagnostiques definitivamente, solo sugiere posibilidades
- Siempre recomienda consulta médica para confirmación
- Prioriza la seguridad del paciente
- Responde en español
- Devuelve JSON válido`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in OpenAI response');
    }

    return JSON.parse(content);
  }

  private buildPrompt(input: AnalysisInput): string {
    const parts = [
      `DATOS DEL PACIENTE:`,
      `- Edad: ${input.patientAge} años`,
      `- Género: ${input.patientGender || 'No especificado'}`,
      `- Alergias: ${input.allergies || 'Ninguna conocida'}`,
      '',
      `SÍNTOMAS REPORTADOS:`,
      input.symptoms.length > 0 ? input.symptoms.map(s => `- ${s}`).join('\n') : '- No especificados',
      '',
      `RESPUESTAS DE LA ENCUESTA:`,
      JSON.stringify(input.responses, null, 2),
    ];

    if (input.voiceTranscript) {
      parts.push('', `TRANSCRIPCIÓN DE VOZ:`, input.voiceTranscript);
    }

    if (input.familyHistory.length > 0) {
      parts.push('', `ANTECEDENTES FAMILIARES:`);
      input.familyHistory.forEach(fh => {
        parts.push(`- ${fh.relationship}: ${fh.conditions?.map((c: any) => c.condition).join(', ') || 'Sin condiciones'}`);
      });
    }

    if (input.recentLabs.length > 0) {
      parts.push('', `RESULTADOS DE LABORATORIO RECIENTES:`);
      input.recentLabs.forEach(lab => {
        parts.push(`- ${lab.labName} (${new Date(lab.collectedAt).toLocaleDateString()}):`);
        lab.results?.forEach((r: any) => {
          parts.push(`  * ${r.testName}: ${r.value} ${r.unit} ${r.flag ? `[${r.flag}]` : ''}`);
        });
      });
    }

    parts.push('', `Por favor analiza esta información y devuelve un JSON con la siguiente estructura:
{
  "summary": "Resumen del análisis",
  "possibleConditions": [{"name": "...", "probability": 0.0-1.0, "icdCode": "..."}],
  "suggestedOrders": [{"type": "LAB|IMAGING|REFERRAL", "code": "...", "description": "...", "reason": "...", "urgency": "ROUTINE|URGENT|STAT"}],
  "recommendations": [{"category": "NUTRITION|EXERCISE|SLEEP|PREVENTION|MEDICATION|MENTAL_HEALTH|LIFESTYLE|URGENT", "title": "...", "content": "...", "priority": 1-10}],
  "redFlags": ["..."],
  "followUpNeeded": true/false
}`);

    return parts.join('\n');
  }

  private ruleBasedAnalysis(input: AnalysisInput): AnalysisResult {
    const result: AnalysisResult = {
      summary: 'Análisis basado en reglas (sin IA)',
      possibleConditions: [],
      suggestedOrders: [],
      recommendations: [],
      redFlags: [],
      followUpNeeded: false,
    };

    // Detectar síntomas de emergencia
    const emergencySymptoms = ['dolor en el pecho', 'dificultad para respirar', 'pérdida de consciencia', 'sangrado abundante'];
    const hasEmergency = input.symptoms.some(s => 
      emergencySymptoms.some(es => s.toLowerCase().includes(es))
    );

    if (hasEmergency) {
      result.redFlags.push('Síntomas de emergencia detectados');
      result.followUpNeeded = true;
      result.recommendations.push({
        category: 'URGENT',
        title: 'Atención de emergencia requerida',
        content: 'Por favor acuda inmediatamente a urgencias o llame al 123',
        priority: 10,
      });
      return result;
    }

    // Análisis básico de síntomas comunes
    const symptomPatterns = [
      {
        keywords: ['fiebre', 'dolor de cabeza', 'malestar'],
        condition: { name: 'Síndrome gripal', probability: 0.6, icdCode: 'J11' },
        orders: [{ type: 'LAB', code: 'hemograma', description: 'Hemograma completo', reason: 'Evaluar infección', urgency: 'ROUTINE' }],
      },
      {
        keywords: ['dolor abdominal', 'náuseas', 'vómito'],
        condition: { name: 'Trastorno gastrointestinal', probability: 0.5, icdCode: 'K30' },
        orders: [{ type: 'LAB', code: 'coprologico', description: 'Coprológico', reason: 'Evaluar función digestiva', urgency: 'ROUTINE' }],
      },
      {
        keywords: ['cansancio', 'fatiga', 'debilidad'],
        condition: { name: 'Fatiga crónica', probability: 0.4, icdCode: 'R53' },
        orders: [
          { type: 'LAB', code: 'tsh', description: 'TSH', reason: 'Evaluar función tiroidea', urgency: 'ROUTINE' },
          { type: 'LAB', code: 'hemograma', description: 'Hemograma completo', reason: 'Descartar anemia', urgency: 'ROUTINE' },
        ],
      },
    ];

    for (const pattern of symptomPatterns) {
      const matches = input.symptoms.some(s => 
        pattern.keywords.some(k => s.toLowerCase().includes(k))
      );
      if (matches) {
        result.possibleConditions.push(pattern.condition);
        result.suggestedOrders.push(...pattern.orders);
      }
    }

    // Recomendaciones generales basadas en edad
    if (input.patientAge >= 40) {
      result.recommendations.push({
        category: 'PREVENTION',
        title: 'Chequeo preventivo recomendado',
        content: 'Se recomienda realizar un chequeo médico anual que incluya perfil lipídico y glucemia',
        priority: 5,
      });
    }

    // Recomendaciones de estilo de vida
    result.recommendations.push({
      category: 'LIFESTYLE',
      title: 'Hidratación adecuada',
      content: 'Recuerde consumir al menos 8 vasos de agua al día',
      priority: 3,
    });

    result.summary = result.possibleConditions.length > 0
      ? `Se identificaron ${result.possibleConditions.length} posible(s) condición(es) basadas en los síntomas reportados`
      : 'No se identificaron condiciones específicas. Se recomienda consulta médica para evaluación completa';

    result.followUpNeeded = result.possibleConditions.length > 0;

    return result;
  }
}
