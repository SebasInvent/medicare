'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Video, 
  Calendar, 
  Clock, 
  User, 
  Star,
  MapPin,
  Award,
  MessageSquare,
  Phone
} from 'lucide-react';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  experience: string;
  education: string;
  languages: string[];
  about: string;
  availableSlots: { date: string; times: string[] }[];
}

export default function DoctorDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDoctor();
  }, [params.id]);

  const loadDoctor = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const mockDoctors: Record<string, Doctor> = {
      '1': {
        id: '1',
        name: 'Dr. Carlos Mendoza',
        specialty: 'Medicina General',
        rating: 4.8,
        reviews: 234,
        experience: '15 años de experiencia',
        education: 'Universidad Nacional de Colombia',
        languages: ['Español', 'Inglés'],
        about: 'Médico general con amplia experiencia en atención primaria y medicina preventiva. Especializado en el manejo integral del paciente adulto.',
        availableSlots: [
          { date: 'Hoy', times: ['10:00', '11:00', '14:00', '15:00'] },
          { date: 'Mañana', times: ['09:00', '10:00', '11:00', '16:00'] },
          { date: 'Pasado mañana', times: ['08:00', '09:00', '14:00'] },
        ],
      },
      '2': {
        id: '2',
        name: 'Dra. María García',
        specialty: 'Cardiología',
        rating: 4.9,
        reviews: 189,
        experience: '12 años de experiencia',
        education: 'Universidad de los Andes',
        languages: ['Español'],
        about: 'Cardióloga especializada en prevención cardiovascular y manejo de hipertensión arterial.',
        availableSlots: [
          { date: 'Hoy', times: ['15:00', '16:00'] },
          { date: 'Mañana', times: ['10:00', '11:00', '14:00'] },
        ],
      },
      '3': {
        id: '3',
        name: 'Dr. Juan Pérez',
        specialty: 'Dermatología',
        rating: 4.7,
        reviews: 156,
        experience: '10 años de experiencia',
        education: 'Universidad Javeriana',
        languages: ['Español', 'Portugués'],
        about: 'Dermatólogo con experiencia en dermatología clínica y estética.',
        availableSlots: [
          { date: 'Mañana', times: ['09:00', '10:00'] },
          { date: 'Pasado mañana', times: ['11:00', '14:00', '15:00'] },
        ],
      },
      '4': {
        id: '4',
        name: 'Dra. Ana López',
        specialty: 'Pediatría',
        rating: 4.9,
        reviews: 312,
        experience: '18 años de experiencia',
        education: 'Universidad del Rosario',
        languages: ['Español', 'Inglés'],
        about: 'Pediatra con especialización en desarrollo infantil y vacunación.',
        availableSlots: [
          { date: 'Hoy', times: ['11:00', '14:00', '15:00', '16:00'] },
          { date: 'Mañana', times: ['08:00', '09:00', '10:00'] },
        ],
      },
    };

    setDoctor(mockDoctors[params.id as string] || mockDoctors['1']);
    setIsLoading(false);
  };

  const handleSchedule = () => {
    if (selectedDate && selectedTime) {
      router.push(`/citas/nueva?type=virtual&doctor=${doctor?.id}&date=${selectedDate}&time=${selectedTime}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Médico no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-20">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => router.back()} className="p-2 bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-lg font-semibold text-white">Perfil del Médico</h1>
        </div>
      </div>

      {/* Doctor Card */}
      <div className="px-6 -mt-16">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center flex-shrink-0">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">{doctor.name}</h2>
              <p className="text-green-600 font-medium">{doctor.specialty}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span className="font-medium">{doctor.rating}</span>
                </div>
                <span className="text-gray-400">•</span>
                <span className="text-gray-500 text-sm">{doctor.reviews} reseñas</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="bg-gray-50 rounded-xl p-3">
              <Award className="w-5 h-5 text-green-500 mb-1" />
              <p className="text-sm text-gray-500">Experiencia</p>
              <p className="font-medium text-gray-900 text-sm">{doctor.experience}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <MessageSquare className="w-5 h-5 text-blue-500 mb-1" />
              <p className="text-sm text-gray-500">Idiomas</p>
              <p className="font-medium text-gray-900 text-sm">{doctor.languages.join(', ')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="px-6 mt-6">
        <h3 className="font-semibold text-gray-900 mb-2">Acerca de</h3>
        <p className="text-gray-600 text-sm leading-relaxed">{doctor.about}</p>
      </div>

      {/* Available Slots */}
      <div className="px-6 mt-6">
        <h3 className="font-semibold text-gray-900 mb-4">Horarios Disponibles</h3>
        
        {doctor.availableSlots.map((slot, index) => (
          <div key={index} className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">{slot.date}</p>
            <div className="flex flex-wrap gap-2">
              {slot.times.map(time => (
                <button
                  key={`${slot.date}-${time}`}
                  onClick={() => { setSelectedDate(slot.date); setSelectedTime(time); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedDate === slot.date && selectedTime === time
                      ? 'bg-green-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-green-500'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Fixed Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4">
        <div className="flex gap-3">
          <button
            onClick={() => router.push('/telemedicina/urgente')}
            className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <Phone className="w-5 h-5" />
            Llamar Ahora
          </button>
          <button
            onClick={handleSchedule}
            disabled={!selectedDate || !selectedTime}
            className="flex-1 py-4 bg-green-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Video className="w-5 h-5" />
            Agendar Cita
          </button>
        </div>
      </div>
    </div>
  );
}
