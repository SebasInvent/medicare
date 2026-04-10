'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Search, 
  User, 
  Video, 
  Phone,
  Calendar,
  Clock,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  documentNumber: string;
  age: number;
}

type ConsultationType = 'video' | 'audio';

export default function NuevaConsultaPage() {
  const router = useRouter();
  const [step, setStep] = useState<'patient' | 'type' | 'schedule' | 'confirm' | 'success'>('patient');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [consultationType, setConsultationType] = useState<ConsultationType | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const patients: Patient[] = [
    { id: '1', name: 'María García López', documentNumber: '1234567890', age: 45 },
    { id: '2', name: 'Juan Pérez Rodríguez', documentNumber: '0987654321', age: 32 },
    { id: '3', name: 'Ana López Martínez', documentNumber: '1122334455', age: 28 },
    { id: '4', name: 'Carlos Ruiz Sánchez', documentNumber: '5544332211', age: 55 },
    { id: '5', name: 'Laura Martínez Gómez', documentNumber: '6677889900', age: 38 },
  ];

  const filteredPatients = patients.filter(
    p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         p.documentNumber.includes(searchQuery)
  );

  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : date.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' }),
      });
    }
    return dates;
  };

  const timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ];

  const handleConfirm = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);
    setStep('success');
  };

  const startImmediateConsultation = () => {
    router.push('/consultas');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <button 
            onClick={() => {
              if (step === 'patient') router.back();
              else if (step === 'type') setStep('patient');
              else if (step === 'schedule') setStep('type');
              else if (step === 'confirm') setStep('schedule');
            }} 
            className="p-2 bg-white/20 rounded-full"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-xl font-bold text-white">Nueva Consulta</h1>
        </div>
        <p className="text-green-100">
          {step === 'patient' && 'Selecciona el paciente'}
          {step === 'type' && 'Tipo de consulta'}
          {step === 'schedule' && 'Programa la consulta'}
          {step === 'confirm' && 'Confirmar consulta'}
          {step === 'success' && 'Consulta programada'}
        </p>
      </div>

      {/* Progress */}
      {step !== 'success' && (
        <div className="px-6 py-4">
          <div className="flex gap-2">
            {['patient', 'type', 'schedule', 'confirm'].map((s, i) => (
              <div 
                key={s}
                className={`h-1 flex-1 rounded-full ${
                  ['patient', 'type', 'schedule', 'confirm'].indexOf(step) >= i 
                    ? 'bg-green-500' 
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="px-6 py-4">
        {/* Step: Patient Selection */}
        {step === 'patient' && (
          <div>
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar paciente..."
                className="w-full pl-12 pr-4 py-3 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="space-y-2">
              {filteredPatients.map(patient => (
                <button
                  key={patient.id}
                  onClick={() => { setSelectedPatient(patient); setStep('type'); }}
                  className="w-full bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-medium text-gray-900">{patient.name}</h3>
                    <p className="text-sm text-gray-500">CC: {patient.documentNumber} • {patient.age} años</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step: Consultation Type */}
        {step === 'type' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
              <p className="text-sm text-gray-500">Paciente seleccionado</p>
              <p className="font-semibold text-gray-900">{selectedPatient?.name}</p>
            </div>

            <button
              onClick={() => { setConsultationType('video'); setStep('schedule'); }}
              className="w-full bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
                <Video className="w-7 h-7 text-purple-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-900">Videollamada</h3>
                <p className="text-sm text-gray-500">Consulta con video en tiempo real</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => { setConsultationType('audio'); setStep('schedule'); }}
              className="w-full bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                <Phone className="w-7 h-7 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-900">Llamada de Voz</h3>
                <p className="text-sm text-gray-500">Consulta solo con audio</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-gray-50 text-sm text-gray-500">o</span>
              </div>
            </div>

            <button
              onClick={startImmediateConsultation}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold"
            >
              Iniciar Consulta Ahora
            </button>
          </div>
        )}

        {/* Step: Schedule */}
        {step === 'schedule' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-green-500" />
                Selecciona una fecha
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {getAvailableDates().map(date => (
                  <button
                    key={date.value}
                    onClick={() => setSelectedDate(date.value)}
                    className={`flex-shrink-0 px-4 py-3 rounded-xl text-center min-w-[80px] ${
                      selectedDate === date.value
                        ? 'bg-green-500 text-white'
                        : 'bg-white text-gray-700 shadow-sm'
                    }`}
                  >
                    <div className="text-sm font-medium">{date.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {selectedDate && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-green-500" />
                  Selecciona una hora
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map(time => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-3 rounded-xl text-sm font-medium ${
                        selectedTime === time
                          ? 'bg-green-500 text-white'
                          : 'bg-white text-gray-700 shadow-sm hover:shadow-md'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedDate && selectedTime && (
              <button
                onClick={() => setStep('confirm')}
                className="w-full py-4 bg-green-500 text-white rounded-xl font-semibold"
              >
                Continuar
              </button>
            )}
          </div>
        )}

        {/* Step: Confirm */}
        {step === 'confirm' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Resumen de la consulta</h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Paciente</p>
                    <p className="font-medium">{selectedPatient?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    {consultationType === 'video' ? (
                      <Video className="w-5 h-5 text-purple-600" />
                    ) : (
                      <Phone className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tipo</p>
                    <p className="font-medium">{consultationType === 'video' ? 'Videollamada' : 'Llamada de voz'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Fecha y hora</p>
                    <p className="font-medium">
                      {new Date(selectedDate).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })} - {selectedTime}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleConfirm}
              disabled={isLoading}
              className="w-full py-4 bg-green-500 text-white rounded-xl font-semibold disabled:opacity-50"
            >
              {isLoading ? 'Programando...' : 'Confirmar Consulta'}
            </button>
          </div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Consulta Programada!</h2>
            <p className="text-gray-500 mb-8">
              La consulta ha sido agendada exitosamente. El paciente recibirá una notificación.
            </p>

            <div className="space-y-3">
              <button
                onClick={() => router.push('/consultas')}
                className="w-full py-4 bg-green-500 text-white rounded-xl font-semibold"
              >
                Ver Mis Consultas
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold"
              >
                Volver al Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
