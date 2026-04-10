'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Shield, 
  Camera, 
  Smartphone, 
  BookOpen, 
  FileCheck, 
  Heart,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Fingerprint,
  Scan,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { 
  loadModels, 
  detectFace, 
  detectFaceOnly,
  descriptorToString 
} from '@/lib/faceRecognition';
import { API_URL } from '@/lib/api';

// ============ VOZ ============
const VOICE_MESSAGES = {
  welcome: "Bienvenido a la certificación GIAT. Registraremos tu rostro para autenticación segura.",
  startCapture: "Iniciando captura facial. Posicione su rostro en el centro.",
  lookFront: "Mire directamente al frente.",
  lookLeft: "Gire levemente a la izquierda.",
  lookRight: "Gire levemente a la derecha.",
  lookUp: "Incline la cabeza hacia arriba.",
  finalCapture: "Última captura. Mantenga la posición.",
  processing: "Procesando datos biométricos.",
  success: "Registro facial completado exitosamente.",
  error: "Ocurrió un error. Intente de nuevo.",
};

const speak = (text: string, enabled: boolean = true) => {
  if (!enabled || typeof window === 'undefined') return;
  window.speechSynthesis?.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES';
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;
  const voices = window.speechSynthesis?.getVoices() || [];
  const spanishVoice = voices.find(v => v.lang.startsWith('es')) || voices[0];
  if (spanishVoice) utterance.voice = spanishVoice;
  window.speechSynthesis?.speak(utterance);
};

const CAPTURE_ANGLES = [
  { id: 1, instruction: 'Mire al frente', voiceKey: 'lookFront' as keyof typeof VOICE_MESSAGES },
  { id: 2, instruction: 'Gire a la izquierda', voiceKey: 'lookLeft' as keyof typeof VOICE_MESSAGES },
  { id: 3, instruction: 'Gire a la derecha', voiceKey: 'lookRight' as keyof typeof VOICE_MESSAGES },
  { id: 4, instruction: 'Incline hacia arriba', voiceKey: 'lookUp' as keyof typeof VOICE_MESSAGES },
  { id: 5, instruction: 'Posición final', voiceKey: 'finalCapture' as keyof typeof VOICE_MESSAGES },
];

type GiatStep = 'intro' | 'loading_models' | 'capturing' | 'saving_face' | 'device' | 'tutorial' | 'consent' | 'health' | 'complete';

interface GiatProgress {
  biometric: boolean;
  device: boolean;
  tutorial: boolean;
  consent: boolean;
  health: boolean;
}

export default function GiatPage() {
  const router = useRouter();
  const { user: contextUser } = useAuth();
  const [localUser, setLocalUser] = useState<any>(null);

  // Fallback: leer de localStorage si AuthContext aún no tiene el user (timing en redirect login→giat)
  useEffect(() => {
    if (!contextUser) {
      try {
        const stored = localStorage.getItem('user');
        if (stored) setLocalUser(JSON.parse(stored));
      } catch {}
    }
  }, [contextUser]);

  const user = contextUser || localUser;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastVoiceRef = useRef<string>('');

  const [step, setStep] = useState<GiatStep>('intro');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [faceDetected, setFaceDetected] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [capturedDescriptors, setCapturedDescriptors] = useState<Float32Array[]>([]);
  const [modelProgress, setModelProgress] = useState(0);
  const [consentChecked, setConsentChecked] = useState(false);

  const [progress, setProgress] = useState<GiatProgress>({
    biometric: false,
    device: false,
    tutorial: false,
    consent: false,
    health: false,
  });

  const completedSteps = Object.values(progress).filter(Boolean).length;
  const totalSteps = 5;

  const speakOnce = useCallback((key: keyof typeof VOICE_MESSAGES, customText?: string) => {
    const text = customText || VOICE_MESSAGES[key];
    if (lastVoiceRef.current === text) return;
    lastVoiceRef.current = text;
    speak(text, voiceEnabled);
  }, [voiceEnabled]);

  useEffect(() => {
    return () => {
      cleanup();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
  }, []);

  // ============ INICIAR CAPTURA FACIAL ============
  const startBiometric = async () => {
    // Verificar que el usuario esté logueado
    if (!user) {
      setErrorMsg('Debes iniciar sesión primero para completar la certificación GIAT.');
      return;
    }

    setStep('loading_models');
    setErrorMsg(null);
    setModelProgress(0);

    try {
      setModelProgress(30);
      await loadModels();
      setModelProgress(60);
      await startCamera();
      setModelProgress(100);
      speakOnce('startCapture');
    } catch (err: any) {
      setErrorMsg(err.message);
      setStep('intro');
      speakOnce('error');
    }
  };

  const startCamera = async () => {
    cleanup();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    });
    streamRef.current = stream;
    setStep('capturing');
  };

  // Attach video cuando entramos en modo captura
  useEffect(() => {
    if (step === 'capturing' && streamRef.current && videoRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.muted = true;
      video.playsInline = true;
      video.onloadedmetadata = async () => {
        try {
          await video.play();
          startFaceDetection();
        } catch (e) {
          console.error('Error play:', e);
        }
      };
    }
  }, [step]);

  const startFaceDetection = () => {
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    detectionIntervalRef.current = setInterval(async () => {
      const video = videoRef.current;
      if (!video || step !== 'capturing') return;
      if (video.readyState < 2 || video.paused) return;
      try {
        const detected = await detectFaceOnly(video);
        setFaceDetected(detected);
      } catch {}
    }, 500);
  };

  // Auto-captura con countdown cuando se detecta cara
  useEffect(() => {
    let countdownTimer: NodeJS.Timeout | null = null;

    if (faceDetected && step === 'capturing' && capturedImages.length < 5) {
      countdownTimer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            if (countdownTimer) clearInterval(countdownTimer);
            captureImage();
            return 3;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setCountdown(3);
    }

    return () => { if (countdownTimer) clearInterval(countdownTimer); };
  }, [faceDetected, step, capturedImages.length]);

  // Voz de ángulo para cada captura
  useEffect(() => {
    if (step === 'capturing' && capturedImages.length < 5) {
      const angle = CAPTURE_ANGLES[capturedImages.length];
      if (angle) speakOnce(angle.voiceKey);
    }
  }, [capturedImages.length, step]);

  const captureImage = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const maxSize = 240;
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const scale = Math.min(maxSize / vw, maxSize / vh, 1);
    canvas.width = Math.round(vw * scale);
    canvas.height = Math.round(vh * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageBase64 = canvas.toDataURL('image/jpeg', 0.3);

    const desc = await detectFace(video);
    if (desc) {
      const newImages = [...capturedImages, imageBase64];
      const newDescriptors = [...capturedDescriptors, desc];
      setCapturedImages(newImages);
      setCapturedDescriptors(newDescriptors);
      console.log(`📸 GIAT Captura ${newImages.length}/5`);

      if (newImages.length >= 5) {
        // Calcular descriptor final (frontal o promedio)
        const distances: number[] = [];
        for (let i = 0; i < newDescriptors.length; i++) {
          for (let j = i + 1; j < newDescriptors.length; j++) {
            let sum = 0;
            for (let k = 0; k < 128; k++) {
              sum += Math.pow(newDescriptors[i][k] - newDescriptors[j][k], 2);
            }
            distances.push(Math.sqrt(sum));
          }
        }
        const avgDist = distances.reduce((a, b) => a + b, 0) / distances.length;
        const finalDescriptor = avgDist < 0.4 ? newDescriptors[0] : (() => {
          const avg = new Float32Array(128);
          for (let i = 0; i < 128; i++) {
            let s = 0;
            for (const d of newDescriptors) s += d[i];
            avg[i] = s / newDescriptors.length;
          }
          return avg;
        })();

        cleanup();
        await saveBiometric(descriptorToString(finalDescriptor), newImages);
      }
    }
  };

  const saveBiometric = async (faceDescriptor: string, faceImages: string[]) => {
    setStep('saving_face');
    speakOnce('processing');

    try {
      const patientId = user?.patientId || user?.id;
      if (!patientId) throw new Error('No se encontró ID de paciente. Inicie sesión de nuevo.');

      const response = await fetch(`${API_URL}/auth/giat-register-biometric`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, faceDescriptor, faceImages }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Error guardando biometría');
      }

      speakOnce('success');
      setProgress(prev => ({ ...prev, biometric: true }));
      setStep('device');
    } catch (err: any) {
      setErrorMsg(err.message);
      setStep('intro');
      speakOnce('error');
    }
  };

  const completeStep = async (stepId: keyof GiatProgress) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setProgress(prev => ({ ...prev, [stepId]: true }));
    setIsLoading(false);

    const stepOrder: GiatStep[] = ['device', 'tutorial', 'consent', 'health'];
    const currentIndex = stepOrder.indexOf(stepId as any);
    if (currentIndex < stepOrder.length - 1) {
      setStep(stepOrder[currentIndex + 1]);
    } else {
      setStep('complete');
    }
  };

  const retryBiometric = () => {
    setCapturedImages([]);
    setCapturedDescriptors([]);
    setErrorMsg(null);
    setCountdown(3);
    setFaceDetected(false);
    lastVoiceRef.current = '';
    startBiometric();
  };

  const getBorderColor = () => {
    if (!faceDetected) return 'border-red-400 shadow-red-400/30';
    return 'border-green-400 shadow-green-400/30';
  };

  // ============ PANTALLA CARGANDO MODELOS ============
  if (step === 'loading_models') {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center">
        <div className="relative w-32 h-32 mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
          <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
          <div className="absolute inset-4 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
            <Fingerprint className="w-12 h-12 text-emerald-400 animate-pulse" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">GIAT</h1>
        <p className="text-emerald-400 text-sm mb-4">Preparando IA de reconocimiento facial...</p>
        <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all" style={{ width: `${modelProgress}%` }} />
        </div>
      </div>
    );
  }

  // ============ PANTALLA DE CAPTURA FULLSCREEN ============
  if (step === 'capturing') {
    const angle = CAPTURE_ANGLES[capturedImages.length] || CAPTURE_ANGLES[0];
    return (
      <div className="fixed inset-0 bg-black">
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
          autoPlay playsInline muted
        />
        <canvas ref={canvasRef} className="hidden" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

        {/* Header */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-none">GIAT</h1>
              <p className="text-emerald-400/80 text-xs">Registro Facial</p>
            </div>
          </div>
          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white"
          >
            {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Face guide */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className={`w-64 h-80 rounded-[50%] border-4 ${getBorderColor()} shadow-[0_0_60px_rgba(0,0,0,0.5)] transition-all duration-300`}>
            <div className="absolute -top-2 -left-2 w-8 h-8 border-l-4 border-t-4 border-inherit rounded-tl-xl" />
            <div className="absolute -top-2 -right-2 w-8 h-8 border-r-4 border-t-4 border-inherit rounded-tr-xl" />
            <div className="absolute -bottom-2 -left-2 w-8 h-8 border-l-4 border-b-4 border-inherit rounded-bl-xl" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 border-r-4 border-b-4 border-inherit rounded-br-xl" />
          </div>
        </div>

        {/* Instruction */}
        <div className="absolute left-0 right-0 top-1/2 mt-48 flex justify-center pointer-events-none">
          <div className="bg-black/60 backdrop-blur-sm rounded-2xl px-6 py-3 border border-white/10">
            <p className="text-white text-center font-medium">{angle.instruction}</p>
          </div>
        </div>

        {/* Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-6 pb-8">
          {/* Capture progress */}
          <div className="flex justify-center gap-2 mb-4">
            {CAPTURE_ANGLES.map((_, i) => (
              <div key={i} className={`w-10 h-1.5 rounded-full transition-all ${
                i < capturedImages.length ? 'bg-emerald-400' : 'bg-white/20'
              }`} />
            ))}
          </div>

          <div className="flex justify-center mb-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
              faceDetected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              <div className={`w-2 h-2 rounded-full ${faceDetected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
              <span className="text-sm font-medium">
                {faceDetected 
                  ? `Capturando en ${countdown}... (${capturedImages.length}/5)`
                  : 'Posicione su rostro'
                }
              </span>
            </div>
          </div>

          <button
            onClick={() => { cleanup(); setStep('intro'); }}
            className="w-full py-3 text-slate-400 text-sm hover:text-white transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  // ============ GUARDANDO BIOMETRÍA ============
  if (step === 'saving_face') {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-full border-4 border-emerald-500/50 flex items-center justify-center">
            <Scan className="w-16 h-16 text-emerald-400 animate-pulse" />
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-emerald-400 animate-ping opacity-30" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Procesando</h2>
        <p className="text-slate-400">Guardando datos biométricos...</p>
        <div className="w-64 h-1 bg-slate-800 rounded-full overflow-hidden mt-6">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 animate-pulse" style={{ width: '70%' }} />
        </div>
      </div>
    );
  }

  // ============ PANTALLAS CON LAYOUT COMPARTIDO ============
  const steps = [
    { id: 'biometric', icon: Camera, title: 'Registro Facial' },
    { id: 'device', icon: Smartphone, title: 'Dispositivo' },
    { id: 'tutorial', icon: BookOpen, title: 'Tutorial' },
    { id: 'consent', icon: FileCheck, title: 'Consentimiento' },
    { id: 'health', icon: Heart, title: 'Perfil de Salud' },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 pt-12 pb-8">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => step === 'intro' ? router.back() : setStep('intro')}
            className="p-2 bg-white/20 rounded-full"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">Certificación GIAT</h1>
            <p className="text-emerald-100 text-sm">Gestión Integral de Acceso a Tecnología</p>
          </div>
          <Shield className="w-8 h-8 text-white" />
        </div>

        {step !== 'intro' && step !== 'complete' && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-white/80 mb-2">
              <span>Progreso</span>
              <span>{completedSteps}/{totalSteps}</span>
            </div>
            <div className="h-2 bg-white/30 rounded-full overflow-hidden">
              <div className="h-full bg-white transition-all" style={{ width: `${(completedSteps / totalSteps) * 100}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="px-6 py-6">
        {/* ═══════ INTRO ═══════ */}
        {step === 'intro' && (
          <div className="space-y-6">
            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-400">{errorMsg}</p>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Bienvenido a GIAT</h2>
              <p className="text-slate-400 text-sm">
                Para garantizar tu seguridad y la de tus datos médicos, necesitamos verificar tu identidad
                y configurar tu acceso al sistema.
              </p>
            </div>

            <div className="space-y-3">
              {steps.map((s, index) => (
                <div
                  key={s.id}
                  className={`bg-slate-900 border rounded-xl p-4 flex items-center gap-4 ${
                    progress[s.id as keyof GiatProgress]
                      ? 'border-emerald-500'
                      : 'border-slate-800'
                  }`}
                >
                  <div className={`p-3 rounded-xl ${
                    progress[s.id as keyof GiatProgress] ? 'bg-emerald-500/20' : 'bg-slate-800'
                  }`}>
                    {progress[s.id as keyof GiatProgress]
                      ? <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      : <s.icon className="w-6 h-6 text-slate-400" />
                    }
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-white">{s.title}</h3>
                  </div>
                  <span className="text-sm text-slate-600">{index + 1}</span>
                </div>
              ))}
            </div>

            {!user ? (
              <button
                onClick={() => router.push('/login')}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                Iniciar Sesión Primero
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={progress.biometric ? () => setStep('device') : startBiometric}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                {progress.biometric ? 'Continuar' : 'Comenzar Registro Facial'}
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* ═══════ DEVICE ═══════ */}
        {step === 'device' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-blue-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Registro de Dispositivo</h2>
              <p className="text-slate-400 text-sm">Este dispositivo será vinculado a tu cuenta.</p>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4 mb-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Dispositivo</span>
                <span className="text-sm font-medium text-slate-300">
                  {typeof navigator !== 'undefined' ? navigator.userAgent.split('(')[1]?.split(')')[0] || 'Dispositivo' : 'Dispositivo'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Navegador</span>
                <span className="text-sm font-medium text-slate-300">
                  {typeof navigator !== 'undefined' && navigator.userAgent.includes('Chrome') ? 'Chrome' :
                   typeof navigator !== 'undefined' && navigator.userAgent.includes('Safari') ? 'Safari' : 'Navegador'}
                </span>
              </div>
            </div>

            <button
              onClick={() => completeStep('device')}
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Registrando...</> : 'Registrar Dispositivo'}
            </button>
          </div>
        )}

        {/* ═══════ TUTORIAL ═══════ */}
        {step === 'tutorial' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-6">Tutorial de Uso</h2>
            <div className="space-y-4 mb-6">
              {[
                { title: 'Triage IA', desc: 'Evalúa tus síntomas con inteligencia artificial' },
                { title: 'Citas Médicas', desc: 'Agenda consultas presenciales o virtuales' },
                { title: 'Telemedicina', desc: 'Consulta con médicos desde cualquier lugar' },
                { title: 'Historial', desc: 'Accede a tu historial médico completo' },
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-slate-800/50 rounded-xl">
                  <span className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-medium text-white">{item.title}</h3>
                    <p className="text-sm text-slate-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => completeStep('tutorial')}
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : 'Entendido, Continuar'}
            </button>
          </div>
        )}

        {/* ═══════ CONSENT ═══════ */}
        {step === 'consent' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Consentimiento Informado</h2>
            <div className="h-64 overflow-y-auto bg-slate-800/50 rounded-xl p-4 mb-6 text-sm text-slate-400">
              <h3 className="font-semibold text-white mb-2">Tratamiento de Datos Personales</h3>
              <p className="mb-4">
                En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013, autorizo a Medicare
                para recolectar, almacenar, usar y procesar mis datos personales y de salud con las
                siguientes finalidades:
              </p>
              <ul className="list-disc pl-4 space-y-2 mb-4">
                <li>Prestación de servicios de salud y telemedicina</li>
                <li>Gestión de citas médicas y seguimiento de tratamientos</li>
                <li>Análisis de síntomas mediante inteligencia artificial</li>
                <li>Comunicación de información relevante sobre mi salud</li>
                <li>Mejora continua de los servicios de salud</li>
              </ul>
              <h3 className="font-semibold text-white mb-2">Derechos del Titular</h3>
              <p>
                Como titular de los datos, tengo derecho a conocer, actualizar, rectificar y solicitar
                la supresión de mis datos personales, así como a revocar la autorización otorgada.
              </p>
            </div>
            <div className="flex items-start gap-3 mb-6">
              <input
                type="checkbox"
                id="consent"
                checked={consentChecked}
                onChange={(e) => {
                  console.log('☑️ Checkbox changed:', e.target.checked);
                  setConsentChecked(e.target.checked);
                }}
                className="mt-1 w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800 cursor-pointer"
              />
              <label htmlFor="consent" className="text-sm text-slate-400">
                He leído y acepto el tratamiento de mis datos personales y de salud.
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                console.log('🔘 Consent button clicked, consentChecked:', consentChecked);
                if (consentChecked) completeStep('consent');
              }}
              disabled={isLoading || !consentChecked}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? 'Guardando...' : 'Aceptar y Continuar'}
            </button>
          </div>
        )}

        {/* ═══════ HEALTH PROFILE ═══════ */}
        {step === 'health' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-2">Perfil de Salud</h2>
            <p className="text-slate-400 text-sm mb-6">Información para mejor atención médica.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de Sangre</label>
                <select className="w-full px-4 py-3 bg-slate-800 border border-slate-700 text-white rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
                  <option value="">Seleccionar</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Alergias Conocidas</label>
                <textarea
                  placeholder="Ej: Penicilina, Mariscos, Polen..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 text-white placeholder:text-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Condiciones Crónicas</label>
                <textarea
                  placeholder="Ej: Diabetes tipo 2, Hipertensión..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 text-white placeholder:text-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
                />
              </div>
            </div>
            <button
              onClick={() => completeStep('health')}
              disabled={isLoading}
              className="w-full py-4 mt-6 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : 'Guardar y Finalizar'}
            </button>
          </div>
        )}

        {/* ═══════ COMPLETE ═══════ */}
        {step === 'complete' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
            <div className="w-24 h-24 bg-emerald-500/20 border-2 border-emerald-500/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">¡Certificación Completa!</h2>
            <p className="text-slate-400 mb-8">
              Ahora tienes acceso completo a todos los servicios de Medicare.
            </p>
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-center gap-2">
                <Shield className="w-6 h-6 text-emerald-400" />
                <span className="font-semibold text-emerald-300">Nivel GIAT: Verificado</span>
              </div>
            </div>
            <button
              onClick={() => router.push('/inicio')}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              Ir al Inicio
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
