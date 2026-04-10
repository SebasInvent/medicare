'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Brain, 
  Mic, 
  MicOff, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  Heart,
  Activity,
  Stethoscope,
  ArrowRight,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';

interface TriageQuestion {
  id: string;
  text: string;
  type: 'text' | 'single' | 'multiple' | 'scale';
  options?: string[];
}

interface TriageResponse {
  questionId: string;
  answer: string | string[] | number;
}

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export default function TriagePage() {
  const router = useRouter();
  const [step, setStep] = useState<'intro' | 'symptoms' | 'questions' | 'analyzing' | 'results'>('intro');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [currentSymptom, setCurrentSymptom] = useState('');
  const [questions, setQuestions] = useState<TriageQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<TriageResponse[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [scaleValue, setScaleValue] = useState(5);
  const [textAnswer, setTextAnswer] = useState('');

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = () => {
    const mockQuestions: TriageQuestion[] = [
      {
        id: 'main_symptom',
        text: '¿Cuál es el motivo principal de su consulta?',
        type: 'text',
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
      },
      {
        id: 'additional_symptoms',
        text: '¿Presenta alguno de estos síntomas adicionales?',
        type: 'multiple',
        options: ['Fiebre', 'Dolor de cabeza', 'Náuseas', 'Mareo', 'Fatiga', 'Dificultad para respirar', 'Ninguno'],
      },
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
    ];
    setQuestions(mockQuestions);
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
    const currentQuestion = questions[currentQuestionIndex];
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
    setTextAnswer('');
    setSelectedOptions([]);
    setScaleValue(5);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      analyzeSymptoms();
    }
  };

  const analyzeSymptoms = async () => {
    setStep('analyzing');

    await new Promise(resolve => setTimeout(resolve, 3000));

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
      recommendations: [
        {
          category: hasEmergency ? 'URGENT' : 'LIFESTYLE',
          title: hasEmergency ? 'Atención de emergencia' : 'Seguimiento recomendado',
          content: hasEmergency 
            ? 'Acuda inmediatamente a urgencias o llame al 123'
            : 'Agende una cita con su médico para evaluación completa',
        },
      ],
      recommendedSpecialty: hasEmergency ? 'Urgencias' : 'Medicina General',
    };

    setAnalysisResult(mockResult);
    setStep('results');
  };

  const toggleOption = (option: string) => {
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter(o => o !== option));
    } else {
      const currentQuestion = questions[currentQuestionIndex];
      if (currentQuestion?.type === 'single') {
        setSelectedOptions([option]);
      } else {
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
      case 'CRITICAL': return 'Crítico';
      case 'HIGH': return 'Alto';
      case 'MEDIUM': return 'Medio';
      case 'LOW': return 'Bajo';
      default: return 'Evaluando...';
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress = questions.length > 0 ? ((currentQuestionIndex) / questions.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-blue-500 px-6 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => router.back()} className="p-2 bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-xl font-bold text-white">Triage IA</h1>
        </div>
        <p className="text-purple-100">Evaluación inteligente de síntomas</p>
      </div>

      <div className="px-6 py-6">
        {/* Intro */}
        {step === 'intro' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center">
                  <Brain className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <h2 className="text-xl font-bold text-gray-800 text-center mb-4">
                ¿Cómo te sientes hoy?
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Nuestro sistema de IA analizará tus síntomas y te dará recomendaciones personalizadas.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 bg-purple-50 rounded-xl text-center">
                  <Heart className="w-6 h-6 text-purple-500 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Análisis de Síntomas</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl text-center">
                  <Activity className="w-6 h-6 text-blue-500 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Clasificación de Riesgo</p>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-6">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-yellow-700">
                    Este sistema no reemplaza la consulta médica. Si es una emergencia, llame al 123.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setStep('symptoms')}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                Comenzar Evaluación
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Symptoms Input */}
        {step === 'symptoms' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              ¿Qué síntomas presenta?
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Escriba sus síntomas o use el micrófono
            </p>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={currentSymptom}
                onChange={(e) => setCurrentSymptom(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
                placeholder="Ej: dolor de cabeza..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <button
                onClick={() => setIsRecording(!isRecording)}
                className={`p-3 rounded-xl ${
                  isRecording ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button
                onClick={addSymptom}
                disabled={!currentSymptom.trim()}
                className="p-3 bg-purple-500 text-white rounded-xl disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-6 min-h-[60px]">
              {symptoms.map((symptom, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-sm flex items-center gap-1"
                >
                  {symptom}
                  <button
                    onClick={() => removeSymptom(symptom)}
                    className="w-4 h-4 rounded-full bg-purple-200 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep('intro')}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium"
              >
                Volver
              </button>
              <button
                onClick={() => setStep('questions')}
                disabled={symptoms.length === 0}
                className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold disabled:opacity-50"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* Questions */}
        {step === 'questions' && currentQuestion && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            {/* Progress */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Pregunta {currentQuestionIndex + 1} de {questions.length}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <h2 className="text-lg font-semibold text-gray-800 mb-6">
              {currentQuestion.text}
            </h2>

            {/* Text input */}
            {currentQuestion.type === 'text' && (
              <textarea
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder="Escriba su respuesta..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 min-h-[100px]"
              />
            )}

            {/* Options */}
            {(currentQuestion.type === 'single' || currentQuestion.type === 'multiple') && (
              <div className="space-y-2">
                {currentQuestion.options?.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => toggleOption(option)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      selectedOptions.includes(option)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedOptions.includes(option)
                          ? 'border-purple-500 bg-purple-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedOptions.includes(option) && (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <span className="text-gray-800">{option}</span>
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
                      className={`w-8 h-8 rounded-full font-semibold text-sm transition-all ${
                        scaleValue === num
                          ? num <= 3 ? 'bg-green-500 text-white' :
                            num <= 6 ? 'bg-yellow-500 text-white' :
                            'bg-red-500 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Sin dolor</span>
                  <span>Dolor extremo</span>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  if (currentQuestionIndex > 0) {
                    setCurrentQuestionIndex(currentQuestionIndex - 1);
                    setResponses(responses.slice(0, -1));
                  } else {
                    setStep('symptoms');
                  }
                }}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium"
              >
                Anterior
              </button>
              <button
                onClick={handleAnswer}
                className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold"
              >
                {currentQuestionIndex === questions.length - 1 ? 'Analizar' : 'Siguiente'}
              </button>
            </div>
          </div>
        )}

        {/* Analyzing */}
        {step === 'analyzing' && (
          <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 animate-pulse">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Analizando síntomas...
            </h2>
            <p className="text-gray-600 mb-6">
              Nuestra IA está evaluando la información
            </p>
            <div className="flex justify-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        {/* Results */}
        {step === 'results' && analysisResult && (
          <div className="space-y-4">
            {/* Risk Level */}
            <div className={`rounded-2xl p-6 text-white ${getRiskColor(analysisResult.riskLevel)}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">Nivel de Riesgo</p>
                  <h2 className="text-2xl font-bold">{getRiskText(analysisResult.riskLevel)}</h2>
                </div>
                <div className="text-right">
                  <p className="text-white/80 text-sm">Puntuación</p>
                  <p className="text-3xl font-bold">{analysisResult.urgencyScore}</p>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">Resumen</h3>
              <p className="text-gray-600 text-sm">{analysisResult.summary}</p>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Recomendaciones</h3>
              {analysisResult.recommendations.map((rec: any, index: number) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className={`p-2 rounded-lg ${
                    rec.category === 'URGENT' ? 'bg-red-100' : 'bg-blue-100'
                  }`}>
                    {rec.category === 'URGENT' 
                      ? <AlertTriangle className="w-5 h-5 text-red-600" />
                      : <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    }
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 text-sm">{rec.title}</h4>
                    <p className="text-gray-600 text-xs">{rec.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Next Step */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Stethoscope className="w-6 h-6 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Especialidad recomendada</p>
                  <p className="font-semibold text-gray-800">{analysisResult.recommendedSpecialty}</p>
                </div>
              </div>
              <button 
                onClick={() => router.push('/citas/nueva')}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold"
              >
                Agendar Cita
              </button>
            </div>

            {/* New Evaluation */}
            <button
              onClick={() => {
                setStep('intro');
                setSymptoms([]);
                setResponses([]);
                setAnalysisResult(null);
                setCurrentQuestionIndex(0);
              }}
              className="w-full py-3 border border-gray-300 text-gray-700 rounded-xl font-medium"
            >
              Nueva Evaluación
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
