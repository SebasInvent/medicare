'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Video, 
  Phone, 
  Calendar, 
  Clock, 
  User,
  Star,
  ChevronRight,
  Search,
  Filter
} from 'lucide-react';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  available: boolean;
  nextSlot?: string;
  image?: string;
}

export default function TelemedicinePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const availableDoctors: Doctor[] = [
    {
      id: '1',
      name: 'Dr. Carlos Mendoza',
      specialty: 'Medicina General',
      rating: 4.8,
      available: true,
      nextSlot: 'Disponible ahora',
    },
    {
      id: '2',
      name: 'Dra. María García',
      specialty: 'Cardiología',
      rating: 4.9,
      available: true,
      nextSlot: 'En 15 minutos',
    },
    {
      id: '3',
      name: 'Dr. Juan Pérez',
      specialty: 'Dermatología',
      rating: 4.7,
      available: false,
      nextSlot: 'Mañana 9:00 AM',
    },
    {
      id: '4',
      name: 'Dra. Ana López',
      specialty: 'Pediatría',
      rating: 4.9,
      available: true,
      nextSlot: 'En 30 minutos',
    },
  ];

  const filteredDoctors = availableDoctors.filter(
    doc => doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           doc.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-8">
        <h1 className="text-xl font-bold text-white mb-2">Telemedicina</h1>
        <p className="text-green-100">Consulta virtual con especialistas</p>
      </div>

      {/* Quick Actions */}
      <div className="px-6 -mt-4">
        <div className="bg-white rounded-2xl shadow-lg p-4">
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => router.push('/telemedicina/urgente')}
              className="p-4 bg-red-50 rounded-xl text-center"
            >
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Phone className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium text-gray-800 text-sm">Consulta Urgente</span>
              <p className="text-xs text-gray-500 mt-1">Atención inmediata</p>
            </button>
            <button 
              onClick={() => router.push('/citas/nueva?type=virtual')}
              className="p-4 bg-blue-50 rounded-xl text-center"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium text-gray-800 text-sm">Programar Cita</span>
              <p className="text-xs text-gray-500 mt-1">Elige fecha y hora</p>
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-6 mt-6">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar médico o especialidad..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <button className="p-3 bg-white border border-gray-200 rounded-xl">
            <Filter className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Available Doctors */}
      <div className="px-6 mt-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Médicos Disponibles</h2>
        
        <div className="space-y-3">
          {filteredDoctors.map((doctor) => (
            <button
              key={doctor.id}
              onClick={() => router.push(`/telemedicina/doctor/${doctor.id}`)}
              className="w-full bg-white rounded-xl p-4 shadow-sm text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                  <User className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{doctor.name}</h3>
                  <p className="text-sm text-gray-500">{doctor.specialty}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-gray-600">{doctor.rating}</span>
                    </div>
                    <span className="text-gray-300">•</span>
                    <span className={`text-sm ${
                      doctor.available ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {doctor.nextSlot}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {doctor.available && (
                    <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  )}
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Info Card */}
      <div className="px-6 mt-6 mb-8">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Video className="w-6 h-6 text-green-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-gray-800">¿Cómo funciona?</h3>
              <p className="text-sm text-gray-600 mt-1">
                Selecciona un médico disponible, confirma tu cita y únete a la videollamada 
                desde la comodidad de tu hogar.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
