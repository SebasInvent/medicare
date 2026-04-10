'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  Video,
  Building2,
  CheckCircle2,
  ChevronRight,
  Stethoscope,
  Heart,
  Brain,
  Eye,
  Bone
} from 'lucide-react';
import { API_URL } from '@/lib/api';

interface Specialty {
  id: string;
  name: string;
  icon: any;
  color: string;
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  photo?: string;
  rating: number;
  availableSlots: number;
}

interface TimeSlot {
  id: string;
  time: string;
  available: boolean;
}

type AppointmentType = 'presencial' | 'virtual';

export default function NuevaCitaPage() {
  const router = useRouter();
  const [step, setStep] = useState<'type' | 'specialty' | 'doctor' | 'datetime' | 'confirm' | 'success'>('type');
  const [appointmentType, setAppointmentType] = useState<AppointmentType | null>(null);
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const specialties: Specialty[] = [
    { id: '1', name: 'Medicina General', icon: Stethoscope, color: 'bg-blue-500' },
    { id: '2', name: 'Cardiología', icon: Heart, color: 'bg-red-500' },
    { id: '3', name: 'Neurología', icon: Brain, color: 'bg-purple-500' },
    { id: '4', name: 'Oftalmología', icon: Eye, color: 'bg-cyan-500' },
    { id: '5', name: 'Traumatología', icon: Bone, color: 'bg-orange-500' },
  ];

  const doctors: Doctor[] = [
    { id: '1', name: 'Dr. Carlos Mendoza', specialty: 'Medicina General', rating: 4.8, availableSlots: 5 },
    { id: '2', name: 'Dra. Ana García', specialty: 'Medicina General', rating: 4.9, availableSlots: 3 },
    { id: '3', name: 'Dr. Roberto Sánchez', specialty: 'Cardiología', rating: 4.7, availableSlots: 2 },
    { id: '4', name: 'Dra. María López', specialty: 'Neurología', rating: 4.9, availableSlots: 4 },
  ];

  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      if (date.getDay() !== 0) {
        dates.push({
          value: date.toISOString().split('T')[0],
          label: date.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }),
        });
      }
    }
    return dates;
  };

  const timeSlots: TimeSlot[] = [
    { id: '1', time: '08:00', available: true },
    { id: '2', time: '08:30', available: true },
    { id: '3', time: '09:00', available: false },
    { id: '4', time: '09:30', available: true },
    { id: '5', time: '10:00', available: true },
    { id: '6', time: '10:30', available: false },
    { id: '7', time: '11:00', available: true },
    { id: '8', time: '14:00', available: true },
    { id: '9', time: '14:30', available: true },
    { id: '10', time: '15:00', available: true },
    { id: '11', time: '15:30', available: false },
    { id: '12', time: '16:00', available: true },
  ];

  const handleConfirm = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsLoading(false);
    setStep('success');
  };

  const filteredDoctors = selectedSpecialty 
    ? doctors.filter(d => d.specialty === selectedSpecialty.name)
    : doctors;

  const availableDates = getAvailableDates();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => step === 'type' ? router.back() : setStep(
            step === 'specialty' ? 'type' :
            step === 'doctor' ? 'specialty' :
            step === 'datetime' ? 'doctor' :
            step === 'confirm' ? 'datetime' : 'type'
          )} className="p-2 bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-xl font-bold text-white">Agendar Cita</h1>
        </div>
        <p className="text-blue-100">
          {step === 'type' && 'Selecciona el tipo de consulta'}
          {step === 'specialty' && 'Elige la especialidad'}
          {step === 'doctor' && 'Selecciona tu médico'}
          {step === 'datetime' && 'Elige fecha y hora'}
          {step === 'confirm' && 'Confirma tu cita'}
          {step === 'success' && '¡Cita agendada!'}
        </p>
      </div>

      {/* Progress */}
      {step !== 'success' && (
        <div className="px-6 py-4">
          <div className="flex gap-2">
            {['type', 'specialty', 'doctor', 'datetime', 'confirm'].map((s, i) => (
              <div 
                key={s}
                className={`h-1 flex-1 rounded-full ${
                  ['type', 'specialty', 'doctor', 'datetime', 'confirm'].indexOf(step) >= i 
                    ? 'bg-blue-500' 
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="px-6 py-4">
        {/* Step: Type */}
        {step === 'type' && (
          <div className="space-y-4">
            <button
              onClick={() => { setAppointmentType('presencial'); setStep('specialty'); }}
              className="w-full bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-7 h-7 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-900">Cita Presencial</h3>
                <p className="text-sm text-gray-500">Visita al consultorio médico</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => { setAppointmentType('virtual'); setStep('specialty'); }}
              className="w-full bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                <Video className="w-7 h-7 text-green-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-gray-900">Telemedicina</h3>
                <p className="text-sm text-gray-500">Consulta virtual por videollamada</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        )}

        {/* Step: Specialty */}
        {step === 'specialty' && (
          <div className="space-y-3">
            {specialties.map(specialty => (
              <button
                key={specialty.id}
                onClick={() => { setSelectedSpecialty(specialty); setStep('doctor'); }}
                className="w-full bg-white rounded-xl p-4 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 ${specialty.color} rounded-xl flex items-center justify-center`}>
                  <specialty.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-medium text-gray-900">{specialty.name}</h3>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            ))}
          </div>
        )}

        {/* Step: Doctor */}
        {step === 'doctor' && (
          <div className="space-y-3">
            {filteredDoctors.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No hay médicos disponibles para esta especialidad
              </div>
            ) : (
              filteredDoctors.map(doctor => (
                <button
                  key={doctor.id}
                  onClick={() => { setSelectedDoctor(doctor); setStep('datetime'); }}
                  className="w-full bg-white rounded-xl p-4 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-7 h-7 text-gray-500" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-medium text-gray-900">{doctor.name}</h3>
                    <p className="text-sm text-gray-500">{doctor.specialty}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-yellow-500">★</span>
                      <span className="text-sm text-gray-600">{doctor.rating}</span>
                      <span className="text-sm text-green-600">• {doctor.availableSlots} turnos disponibles</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              ))
            )}
          </div>
        )}

        {/* Step: DateTime */}
        {step === 'datetime' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Selecciona una fecha
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {availableDates.map(date => (
                  <button
                    key={date.value}
                    onClick={() => setSelectedDate(date.value)}
                    className={`flex-shrink-0 px-4 py-3 rounded-xl text-center ${
                      selectedDate === date.value
                        ? 'bg-blue-500 text-white'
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
                  <Clock className="w-5 h-5 text-blue-500" />
                  Selecciona una hora
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map(slot => (
                    <button
                      key={slot.id}
                      onClick={() => slot.available && setSelectedTime(slot.time)}
                      disabled={!slot.available}
                      className={`py-3 rounded-xl text-sm font-medium ${
                        selectedTime === slot.time
                          ? 'bg-blue-500 text-white'
                          : slot.available
                            ? 'bg-white text-gray-700 shadow-sm hover:shadow-md'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedDate && selectedTime && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Motivo de la consulta (opcional)</h3>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe brevemente el motivo de tu consulta..."
                  className="w-full p-4 bg-white border border-gray-200 rounded-xl resize-none h-24 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}

            {selectedDate && selectedTime && (
              <button
                onClick={() => setStep('confirm')}
                className="w-full py-4 bg-blue-500 text-white rounded-xl font-semibold"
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
              <h3 className="font-semibold text-gray-900 mb-4">Resumen de tu cita</h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    {appointmentType === 'virtual' ? (
                      <Video className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Building2 className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tipo de cita</p>
                    <p className="font-medium">{appointmentType === 'virtual' ? 'Telemedicina' : 'Presencial'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Especialidad</p>
                    <p className="font-medium">{selectedSpecialty?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Médico</p>
                    <p className="font-medium">{selectedDoctor?.name}</p>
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

                {reason && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-gray-500 mb-1">Motivo</p>
                    <p className="text-gray-700">{reason}</p>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleConfirm}
              disabled={isLoading}
              className="w-full py-4 bg-blue-500 text-white rounded-xl font-semibold disabled:opacity-50"
            >
              {isLoading ? 'Agendando...' : 'Confirmar Cita'}
            </button>
          </div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Cita Agendada!</h2>
            <p className="text-gray-500 mb-8">
              Tu cita ha sido confirmada exitosamente. Recibirás un recordatorio antes de la consulta.
            </p>

            <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 text-left">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-gray-500" />
                </div>
                <div>
                  <p className="font-semibold">{selectedDoctor?.name}</p>
                  <p className="text-sm text-gray-500">{selectedSpecialty?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{new Date(selectedDate).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 mt-1">
                <Clock className="w-4 h-4" />
                <span>{selectedTime}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => router.push('/citas')}
                className="w-full py-4 bg-blue-500 text-white rounded-xl font-semibold"
              >
                Ver Mis Citas
              </button>
              <button
                onClick={() => router.push('/inicio')}
                className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold"
              >
                Volver al Inicio
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
