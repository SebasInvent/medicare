'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Phone, 
  Video, 
  User, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';

type CallStatus = 'waiting' | 'connecting' | 'connected' | 'ended';

export default function ConsultaUrgentePage() {
  const router = useRouter();
  const [status, setStatus] = useState<CallStatus>('waiting');
  const [waitTime, setWaitTime] = useState(0);
  const [doctor, setDoctor] = useState<{ name: string; specialty: string } | null>(null);

  useEffect(() => {
    if (status === 'waiting') {
      const interval = setInterval(() => {
        setWaitTime(prev => prev + 1);
      }, 1000);

      const timeout = setTimeout(() => {
        setStatus('connecting');
        setDoctor({ name: 'Dr. Carlos Mendoza', specialty: 'Medicina General' });
        setTimeout(() => setStatus('connected'), 3000);
      }, 5000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [status]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const endCall = () => {
    setStatus('ended');
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="px-6 pt-12 pb-4 flex items-center justify-between">
        <button onClick={() => router.back()} className="p-2 bg-white/10 rounded-full">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">Consulta Urgente</h1>
        <div className="w-9" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {status === 'waiting' && (
          <div className="text-center">
            <div className="w-32 h-32 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <Phone className="w-16 h-16 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Buscando médico disponible</h2>
            <p className="text-gray-400 mb-4">Por favor espere mientras conectamos con un especialista</p>
            <div className="flex items-center justify-center gap-2 text-gray-300">
              <Clock className="w-5 h-5" />
              <span>Tiempo de espera: {formatTime(waitTime)}</span>
            </div>
            <div className="mt-8 flex justify-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        {status === 'connecting' && (
          <div className="text-center">
            <div className="w-32 h-32 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-16 h-16 text-green-400 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Conectando...</h2>
            <p className="text-gray-400">Estableciendo conexión con {doctor?.name}</p>
          </div>
        )}

        {status === 'connected' && (
          <div className="text-center w-full">
            <div className="relative mb-8">
              <div className="w-40 h-40 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto">
                <User className="w-20 h-20 text-white" />
              </div>
              <div className="absolute bottom-2 right-1/2 translate-x-1/2 bg-green-500 px-3 py-1 rounded-full flex items-center gap-1">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span className="text-white text-sm font-medium">En llamada</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">{doctor?.name}</h2>
            <p className="text-gray-400 mb-8">{doctor?.specialty}</p>

            <div className="bg-gray-800 rounded-2xl p-6 mb-8">
              <p className="text-gray-300 text-sm mb-4">
                Esta es una simulación de consulta urgente. En producción, aquí se mostraría la videollamada en tiempo real.
              </p>
              <div className="flex items-center justify-center gap-2 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span>Conexión establecida</span>
              </div>
            </div>
          </div>
        )}

        {status === 'ended' && (
          <div className="text-center">
            <div className="w-32 h-32 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-16 h-16 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Consulta finalizada</h2>
            <p className="text-gray-400 mb-8">Gracias por usar nuestro servicio de telemedicina</p>
            <button
              onClick={() => router.push('/inicio')}
              className="w-full py-4 bg-blue-500 text-white rounded-xl font-semibold"
            >
              Volver al inicio
            </button>
          </div>
        )}
      </div>

      {/* Call Controls */}
      {(status === 'waiting' || status === 'connecting' || status === 'connected') && (
        <div className="px-6 pb-12">
          <div className="flex justify-center gap-6">
            <button className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center">
              <Video className="w-7 h-7 text-white" />
            </button>
            <button 
              onClick={endCall}
              className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center"
            >
              <Phone className="w-7 h-7 text-white rotate-[135deg]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
