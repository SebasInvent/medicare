'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  Mic, 
  MicOff, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  Heart,
  Activity,
  Thermometer,
  Stethoscope,
  ArrowRight,
  Loader2,
  User,
  FileText,
  AlertCircle
} from 'lucide-react';

interface TriageQuestion {
  id: string;
  text: string;
  type: 'text' | 'single' | 'multiple' | 'scale';
  options?: string[];
  min?: number;
  max?: number;
  required?: boolean;
}

interface TriageCategory {
  id: string;
  name: string;
  questions: TriageQuestion[];
}

interface TriageResponse {
  questionId: string;
  answer: string | string[] | number;
}

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export default function TriagePage() {
  const [step, setStep] = useState<'intro' | 'symptoms' | 'questions' | 'analyzing' | 'results'>('intro');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [currentSymptom, setCurrentSymptom] = useState('');
  const [categories, setCategories] = useState<TriageCategory[]>([]);
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<TriageResponse[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [scaleValue, setScaleValue] = useState(5);
  const [textAnswer, setTextAnswer] = useState('');

  // Cargar preguntas al iniciar
  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    // Simular carga de preguntas (en producción vendría del backend)
    const mockCategories: TriageCategory[] = [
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
        ],
      },
      {
        id: 'additional',
        name: 'Síntomas Adicionales',
        questions: [
          {
            id: 'additional_symptoms',
            text: '¿Presenta alguno de estos síntomas adicionales?',
            type: 'multiple',
            options: ['Fiebre', 'Dolor de cabeza', 'Náuseas', 'Mareo', 'Fatiga', 'Dificultad para respirar', 'Ninguno'],
          },
        ],
      },
      {
        id: 'warning',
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
    ];
    setCategories(mockCategories);
  };

  const addSymptom = () => {
    if (currentSymptom.trim() && !symptoms.includes(currentSymptom.trim())) {
      setSymptoms([...symptoms, currentSymptom.trim()]);
      setCurrentSymptom('');
    }
  };

  const removeSymptom = (symptom: string) => {
    setSymptoms(symptoms.filter(s => s !== symptom));
  };

  const handleAnswer = () => {
    const currentCategory = categories[currentCategoryIndex];
    const currentQuestion = currentCategory?.questions[currentQuestionIndex];
    
    if (!currentQuestion) return;

    let answer: string | string[] | number;
    
    switch (currentQuestion.type) {
      case 'text':
        answer = textAnswer;
        break;
      case 'single':
        answer = selectedOptions[0] || '';
        break;
      case 'multiple':
        answer = selectedOptions;
        break;
      case 'scale':
        answer = scaleValue;
        break;
      default:
        answer = '';
    }

    const newResponse: TriageResponse = {
      questionId: currentQuestion.id,
      answer,
    };

    setResponses([...responses, newResponse]);
    
    // Reset inputs
    setTextAnswer('');
    setSelectedOptions([]);
    setScaleValue(5);

    // Avanzar a siguiente pregunta
    if (currentQuestionIndex < currentCategory.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else if (currentCategoryIndex < categories.length - 1) {
      setCurrentCategoryIndex(currentCategoryIndex + 1);
      setCurrentQuestionIndex(0);
    } else {
      // Terminó todas las preguntas
      analyzeSymptoms();
    }
  };

  const analyzeSymptoms = async () => {
    setStep('analyzing');
    setIsLoading(true);

    // Simular análisis (en producción llamaría al backend)
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Determinar nivel de riesgo basado en respuestas
    const emergencyResponse = responses.find(r => r.questionId === 'emergency_symptoms');
    const hasEmergency = emergencyResponse && 
      Array.isArray(emergencyResponse.answer) && 
      emergencyResponse.answer.some(a => a !== 'Ninguno');

    const painResponse = responses.find(r => r.questionId === 'pain_level');
    const painLevel = typeof painResponse?.answer === 'number' ? painResponse.answer : 0;

    let riskLevel: RiskLevel = 'LOW';
    if (hasEmergency) {
      riskLevel = 'CRITICAL';
    } else if (painLevel >= 8) {
      riskLevel = 'HIGH';
    } else if (painLevel >= 5) {
      riskLevel = 'MEDIUM';
    }

    const mockResult = {
      riskLevel,
      urgencyScore: hasEmergency ? 95 : painLevel * 10,
      summary: hasEmergency 
        ? 'Se detectaron síntomas de emergencia. Requiere atención inmediata.'
        : 'Análisis completado. Se recomienda seguimiento médico.',
      possibleConditions: [
        { name: 'Evaluación pendiente', probability: 0.8, icdCode: 'R69' },
      ],
      recommendations: [
        {
          category: hasEmergency ? 'URGENT' : 'LIFESTYLE',
          title: hasEmergency ? 'Atención de emergencia' : 'Seguimiento recomendado',
          content: hasEmergency 
            ? 'Acuda inmediatamente a urgencias o llame al 123'
            : 'Agende una cita con su médico para evaluación completa',
          priority: hasEmergency ? 10 : 5,
        },
      ],
      recommendedSpecialty: hasEmergency ? 'Urgencias' : 'Medicina General',
      recommendedAction: hasEmergency 
        ? 'Acudir a urgencias inmediatamente'
        : 'Agendar cita médica en los próximos días',
    };

    setAnalysisResult(mockResult);
    setIsLoading(false);
    setStep('results');
  };

  const toggleOption = (option: string) => {
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter(o => o !== option));
    } else {
      const currentQuestion = categories[currentCategoryIndex]?.questions[currentQuestionIndex];
      if (currentQuestion?.type === 'single') {
        setSelectedOptions([option]);
      } else {
        // Para multiple, si selecciona "Ninguno", quitar los demás
        if (option === 'Ninguno') {
          setSelectedOptions(['Ninguno']);
        } else {
          setSelectedOptions([...selectedOptions.filter(o => o !== 'Ninguno'), option]);
        }
      }
    }
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'CRITICAL': return 'bg-red-500';
      case 'HIGH': return 'bg-orange-500';
      case 'MEDIUM': return 'bg-yellow-500';
      case 'LOW': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskText = (level: RiskLevel) => {
    switch (level) {
      case 'CRITICAL': return 'Crítico - Atención Inmediata';
      case 'HIGH': return 'Alto - Atención Prioritaria';
      case 'MEDIUM': return 'Medio - Seguimiento Recomendado';
      case 'LOW': return 'Bajo - Sin Urgencia';
      default: return 'Evaluando...';
    }
  };

  const currentCategory = categories[currentCategoryIndex];
  const currentQuestion = currentCategory?.questions[currentQuestionIndex];
  const totalQuestions = categories.reduce((sum, cat) => sum + cat.questions.length, 0);
  const answeredQuestions = responses.length;
  const progress = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Triage IA</h1>
          <p className="text-gray-600 mt-2">Evaluación inteligente de síntomas</p>
        </div>

        {/* Intro Step */}
        {step === 'intro' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="p-4 bg-blue-50 rounded-xl">
                <Heart className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Análisis de Síntomas</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-xl">
                <Activity className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Clasificación de Riesgo</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl">
                <Stethoscope className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Recomendaciones</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-xl">
                <FileText className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Órdenes Sugeridas</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="text-left">
                  <p className="font-medium text-yellow-800">Importante</p>
                  <p className="text-sm text-yellow-700">
                    Este sistema es una herramienta de apoyo y no reemplaza la consulta médica profesional.
                    Si presenta una emergencia, llame al 123 o acuda a urgencias.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep('symptoms')}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all flex items-center gap-2 mx-auto"
            >
              Comenzar Evaluación
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Symptoms Step */}
        {step === 'symptoms' && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              ¿Qué síntomas presenta?
            </h2>
            <p className="text-gray-600 mb-6">
              Escriba sus síntomas uno por uno o use el micrófono para dictarlos.
            </p>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={currentSymptom}
                onChange={(e) => setCurrentSymptom(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
                placeholder="Ej: dolor de cabeza, fiebre, tos..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={() => setIsRecording(!isRecording)}
                className={`p-3 rounded-xl transition-all ${
                  isRecording 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>
              <button
                onClick={addSymptom}
                disabled={!currentSymptom.trim()}
                className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            {/* Lista de síntomas */}
            <div className="flex flex-wrap gap-2 mb-8">
              {symptoms.map((symptom, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full flex items-center gap-2"
                >
                  {symptom}
                  <button
                    onClick={() => removeSymptom(symptom)}
                    className="w-5 h-5 rounded-full bg-blue-200 hover:bg-blue-300 flex items-center justify-center"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep('intro')}
                className="px-6 py-3 text-gray-600 hover:text-gray-800"
              >
                Volver
              </button>
              <button
                onClick={() => setStep('questions')}
                disabled={symptoms.length === 0}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Continuar
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Questions Step */}
        {step === 'questions' && currentQuestion && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Progress bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>{currentCategory?.name}</span>
                <span>{Math.round(progress)}% completado</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {currentQuestion.text}
            </h2>

            {/* Text input */}
            {currentQuestion.type === 'text' && (
              <textarea
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder="Escriba su respuesta..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[120px]"
              />
            )}

            {/* Single/Multiple choice */}
            {(currentQuestion.type === 'single' || currentQuestion.type === 'multiple') && (
              <div className="grid gap-3">
                {currentQuestion.options?.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => toggleOption(option)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedOptions.includes(option)
                        ? 'border-blue-500 bg-blue-50 text-blue-800'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedOptions.includes(option)
                          ? 'border-blue-500 bg-blue-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedOptions.includes(option) && (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        )}
                      </div>
                      {option}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Scale */}
            {currentQuestion.type === 'scale' && (
              <div className="py-4">
                <div className="flex justify-between mb-4">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      onClick={() => setScaleValue(num)}
                      className={`w-10 h-10 rounded-full font-semibold transition-all ${
                        scaleValue === num
                          ? num <= 3 ? 'bg-green-500 text-white' :
                            num <= 6 ? 'bg-yellow-500 text-white' :
                            'bg-red-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Sin dolor</span>
                  <span>Dolor extremo</span>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <button
                onClick={() => {
                  if (currentQuestionIndex > 0) {
                    setCurrentQuestionIndex(currentQuestionIndex - 1);
                  } else if (currentCategoryIndex > 0) {
                    setCurrentCategoryIndex(currentCategoryIndex - 1);
                    setCurrentQuestionIndex(categories[currentCategoryIndex - 1].questions.length - 1);
                  } else {
                    setStep('symptoms');
                  }
                  // Remover última respuesta
                  setResponses(responses.slice(0, -1));
                }}
                className="px-6 py-3 text-gray-600 hover:text-gray-800"
              >
                Anterior
              </button>
              <button
                onClick={handleAnswer}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:opacity-90 flex items-center gap-2"
              >
                {currentCategoryIndex === categories.length - 1 && 
                 currentQuestionIndex === currentCategory.questions.length - 1
                  ? 'Analizar'
                  : 'Siguiente'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Analyzing Step */}
        {step === 'analyzing' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 mb-6 animate-pulse">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Analizando sus síntomas...
            </h2>
            <p className="text-gray-600 mb-8">
              Nuestra IA está evaluando la información proporcionada
            </p>
            <div className="flex justify-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        {/* Results Step */}
        {step === 'results' && analysisResult && (
          <div className="space-y-6">
            {/* Risk Level Card */}
            <div className={`rounded-2xl shadow-xl p-8 text-white ${getRiskColor(analysisResult.riskLevel)}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 mb-1">Nivel de Riesgo</p>
                  <h2 className="text-2xl font-bold">{getRiskText(analysisResult.riskLevel)}</h2>
                </div>
                <div className="text-right">
                  <p className="text-white/80 mb-1">Puntuación</p>
                  <p className="text-4xl font-bold">{analysisResult.urgencyScore}</p>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Resumen del Análisis</h3>
              <p className="text-gray-600">{analysisResult.summary}</p>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Recomendaciones</h3>
              <div className="space-y-4">
                {analysisResult.recommendations.map((rec: any, index: number) => (
                  <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className={`p-2 rounded-lg ${
                      rec.category === 'URGENT' ? 'bg-red-100' : 'bg-blue-100'
                    }`}>
                      {rec.category === 'URGENT' 
                        ? <AlertTriangle className="w-5 h-5 text-red-600" />
                        : <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      }
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">{rec.title}</h4>
                      <p className="text-gray-600 text-sm">{rec.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Siguiente Paso</h3>
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl">
                <Stethoscope className="w-8 h-8 text-blue-600" />
                <div className="flex-1">
                  <p className="font-medium text-gray-800">Especialidad recomendada</p>
                  <p className="text-blue-600">{analysisResult.recommendedSpecialty}</p>
                </div>
                <button className="px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600">
                  Agendar Cita
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setStep('intro');
                  setSymptoms([]);
                  setResponses([]);
                  setAnalysisResult(null);
                  setCurrentCategoryIndex(0);
                  setCurrentQuestionIndex(0);
                }}
                className="flex-1 px-6 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200"
              >
                Nueva Evaluación
              </button>
              <button className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:opacity-90">
                Descargar Reporte
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
