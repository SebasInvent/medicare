'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle,
  XCircle,
  Loader2,
  RefreshCw,
  KeyRound,
  Shield,
} from 'lucide-react';

// Importación dinámica de face-api.js para evitar errores de 'fs'
let faceRecognitionLib: any = null;
const loadFaceRecognition = async () => {
  if (!faceRecognitionLib) {
    faceRecognitionLib = await import('@/lib/faceRecognition');
  }
  return faceRecognitionLib;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type Step = 'loading' | 'camera' | 'verifying' | 'recognized' | 'not_registered' | 'verification_failed';

interface RegisteredUser {
  id: string;
  name: string;
  license: string;
  specialty: string;
  descriptor: string;
}

interface FaceLoginProps {
  onSuccess?: (user: any, token: string) => void;
  onManualLogin?: () => void;
}

export default function FaceLogin({ onSuccess, onManualLogin }: FaceLoginProps) {
  const router = useRouter();

  const [step, setStep] = useState<Step>('loading');
  const [status, setStatus] = useState('Iniciando...');
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [recognizedUser, setRecognizedUser] = useState<RegisteredUser | null>(null);
  const [similarity, setSimilarity] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    // Carga face-api.js dinámicamente antes de iniciar
    loadFaceRecognition().then(() => {
      init();
    });
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  };

  const init = async () => {
    try {
      setStatus('Cargando profesionales...');
      const res = await fetch(`${API_URL}/auth/registered-faces`);
      const data = await res.json();
      
      // Filtrar solo profesionales con descriptor facial
      const professionals = (data.users || []).filter((u: any) => u.descriptor);
      setRegisteredUsers(professionals);
      console.log(`📋 ${professionals.length} profesionales con Face ID`);

      setStatus('Preparando IA...');
      const lib = await loadFaceRecognition();
      await lib.loadModels();

      setStatus('Iniciando cámara...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;

      setStep('camera');
      setStatus('Posicione su rostro frente a la cámara');

      await new Promise(resolve => setTimeout(resolve, 100));
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(console.error);
      }

    } catch (err: any) {
      console.error('Init error:', err);
      setStatus(`Error: ${err.message}`);
    }
  };

  const startVerification = async () => {
    if (isProcessingRef.current || !videoRef.current) return;
    
    if (registeredUsers.length === 0) {
      setStep('not_registered');
      return;
    }

    isProcessingRef.current = true;
    setStep('verifying');
    setStatus('Analizando rostro...');

    try {
      const lib = await loadFaceRecognition();
      const descriptor = await lib.detectFace(videoRef.current);

      if (!descriptor) {
        setStep('verification_failed');
        setStatus('No se detectó ningún rostro');
        isProcessingRef.current = false;
        return;
      }

      // Comparar con usuarios registrados
      const comparisons: Array<{ user: RegisteredUser; distance: number }> = [];

      for (const user of registeredUsers) {
        try {
          const lib = await loadFaceRecognition();
          const storedDesc = lib.stringToDescriptor(user.descriptor);
          const distance = lib.euclideanDistance(descriptor, storedDesc);
          comparisons.push({ user, distance });
        } catch (e) {
          console.error('Error comparando:', e);
        }
      }

      comparisons.sort((a, b) => a.distance - b.distance);

      if (comparisons.length === 0) {
        setStep('verification_failed');
        isProcessingRef.current = false;
        return;
      }

      const best = comparisons[0];
      const sim = Math.max(0, Math.min(100, ((1.2 - best.distance) / 1.2) * 100));
      setSimilarity(Math.round(sim));

      console.log(`🔍 Mejor match: ${best.user.name} (dist: ${best.distance.toFixed(4)}, sim: ${sim.toFixed(0)}%)`);

      // Umbral: distancia < 0.6 = reconocido
      if (best.distance <= 0.6) {
        stopCamera();
        setRecognizedUser(best.user);
        setStep('recognized');

        // Auto-login
        setLoading(true);
        const loginResponse = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ license: best.user.license }),
        });

        if (loginResponse.ok) {
          const data = await loginResponse.json();
          localStorage.setItem('doctor_token', data.access_token);
          localStorage.setItem('doctor_user', JSON.stringify(data.user));

          if (onSuccess) {
            onSuccess(data.user, data.access_token);
          } else {
            router.push('/dashboard');
          }
        } else {
          setError('Error al iniciar sesión');
          setLoading(false);
        }
      } else {
        setStep('verification_failed');
        setStatus('Rostro no reconocido');
      }

    } catch (err: any) {
      console.error('Verification error:', err);
      setStep('verification_failed');
    } finally {
      isProcessingRef.current = false;
    }
  };

  const retry = () => {
    isProcessingRef.current = false;
    setRecognizedUser(null);
    setError('');
    setSimilarity(0);
    setStep('loading');
    init();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Loading */}
      {step === 'loading' && (
        <div className="bg-white rounded-2xl p-8 text-center shadow-lg">
          <Loader2 className="w-12 h-12 mx-auto text-green-600 animate-spin mb-4" />
          <p className="text-gray-900 font-medium">{status}</p>
        </div>
      )}

      {/* Camera */}
      {step === 'camera' && (
        <div className="bg-white rounded-2xl p-6 shadow-lg space-y-4">
          <div className="text-center mb-2">
            <h2 className="text-lg font-bold text-gray-900">Verificación Facial</h2>
            <p className="text-sm text-gray-500">Tu rostro es tu contraseña</p>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-gray-900 aspect-[4/3]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-40 h-52 rounded-full border-4 border-white/50" />
            </div>

            <div className="absolute bottom-3 left-3 right-3">
              <div className="bg-black/50 backdrop-blur rounded-xl px-4 py-2 text-center">
                <p className="text-white text-sm">{status}</p>
              </div>
            </div>
          </div>

          <button
            onClick={startVerification}
            className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <Shield className="w-5 h-5" />
            Verificar Identidad
          </button>

          {onManualLogin && (
            <button
              onClick={onManualLogin}
              className="w-full py-3 border-2 border-green-600 text-green-600 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <KeyRound className="w-5 h-5" />
              Usar Licencia Médica
            </button>
          )}
        </div>
      )}

      {/* Verifying */}
      {step === 'verifying' && (
        <div className="bg-white rounded-2xl p-8 text-center shadow-lg">
          <div className="relative mb-6">
            <video
              ref={videoRef}
              className="w-32 h-32 mx-auto rounded-full object-cover border-4 border-green-500"
              style={{ transform: 'scaleX(-1)' }}
              autoPlay
              playsInline
              muted
            />
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
              <div className="bg-green-600 text-white text-xs px-3 py-1 rounded-full">
                Verificando...
              </div>
            </div>
          </div>

          <h2 className="text-lg font-bold text-gray-900 mb-2">Analizando Rostro</h2>
          <p className="text-gray-500 text-sm">{status}</p>
        </div>
      )}

      {/* Recognized */}
      {step === 'recognized' && recognizedUser && (
        <div className="bg-white rounded-2xl p-8 text-center shadow-lg">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Identidad Verificada!</h2>
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-xl font-semibold text-green-600">{recognizedUser.name}</p>
            <p className="text-sm text-gray-500">{recognizedUser.specialty}</p>
            <p className="text-xs text-gray-400 mt-1">{recognizedUser.license}</p>
            <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full mt-2">
              🔐 {similarity}% similitud
            </span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center gap-2 text-green-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Iniciando sesión...</span>
            </div>
          ) : (
            <p className="text-green-600">Redirigiendo al dashboard...</p>
          )}
        </div>
      )}

      {/* Not Registered */}
      {step === 'not_registered' && (
        <div className="bg-white rounded-2xl p-8 text-center shadow-lg">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
            <KeyRound className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Sin profesionales registrados</h2>
          <p className="text-gray-500 mb-6">No hay profesionales con biometría registrada.</p>

          {onManualLogin && (
            <button
              onClick={onManualLogin}
              className="w-full py-3 border-2 border-green-600 text-green-600 rounded-xl font-medium"
            >
              Ingresar con Licencia
            </button>
          )}
        </div>
      )}

      {/* Verification Failed */}
      {step === 'verification_failed' && (
        <div className="bg-white rounded-2xl p-8 text-center shadow-lg">
          <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
            <XCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Verificación Fallida</h2>
          <p className="text-gray-500 mb-4">{status || 'No se pudo verificar tu identidad.'}</p>

          <div className="space-y-2">
            <button
              onClick={retry}
              className="w-full py-3 bg-green-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Intentar de Nuevo
            </button>
            {onManualLogin && (
              <button
                onClick={onManualLogin}
                className="w-full py-3 text-gray-600 font-medium"
              >
                Ingresar con Licencia
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
