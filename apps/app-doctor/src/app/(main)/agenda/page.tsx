'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  User, 
  Video,
  MapPin,
  Plus
} from 'lucide-react';

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  duration: string;
  type: 'presencial' | 'virtual';
  location?: string;
  reason: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed';
}

export default function AgendaPage() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const appointments: Appointment[] = [
    { id: '1', patientName: 'María García', time: '09:00', duration: '30 min', type: 'presencial', location: 'Consultorio 3', reason: 'Control mensual', status: 'completed' },
    { id: '2', patientName: 'Juan Pérez', time: '10:00', duration: '45 min', type: 'virtual', reason: 'Seguimiento tratamiento', status: 'in_progress' },
    { id: '3', patientName: 'Ana López', time: '11:30', duration: '30 min', type: 'presencial', location: 'Consultorio 3', reason: 'Primera consulta', status: 'confirmed' },
    { id: '4', patientName: 'Carlos Ruiz', time: '14:00', duration: '30 min', type: 'virtual', reason: 'Revisión exámenes', status: 'pending' },
    { id: '5', patientName: 'Laura Martínez', time: '15:30', duration: '45 min', type: 'presencial', location: 'Consultorio 3', reason: 'Control diabetes', status: 'pending' },
  ];

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-CO', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-gray-200 text-gray-600';
      case 'in_progress': return 'bg-green-500 text-white';
      case 'confirmed': return 'bg-blue-100 text-blue-600';
      default: return 'bg-yellow-100 text-yellow-600';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Completada';
      case 'in_progress': return 'En curso';
      case 'confirmed': return 'Confirmada';
      default: return 'Pendiente';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-6">
        <h1 className="text-xl font-bold text-white mb-4">Mi Agenda</h1>
        
        {/* Date Navigation */}
        <div className="flex items-center justify-between bg-white/20 rounded-xl p-3">
          <button className="p-2 text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-white font-medium capitalize">
            {formatDate(selectedDate)}
          </span>
          <button className="p-2 text-white">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="px-6 -mt-2">
        <div className="bg-white rounded-xl p-4 shadow-sm flex justify-around">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-800">{appointments.length}</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {appointments.filter(a => a.status === 'completed').length}
            </p>
            <p className="text-xs text-gray-500">Completadas</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {appointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length}
            </p>
            <p className="text-xs text-gray-500">Pendientes</p>
          </div>
        </div>
      </div>

      {/* Appointments */}
      <div className="px-6 py-4">
        <div className="space-y-3">
          {appointments.map((apt) => (
            <div 
              key={apt.id}
              className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${
                apt.status === 'in_progress' ? 'border-green-500' :
                apt.status === 'completed' ? 'border-gray-300' : 'border-blue-500'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold text-gray-800">{apt.time}</span>
                  <span className="text-sm text-gray-400">({apt.duration})</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                  {getStatusLabel(apt.status)}
                </span>
              </div>
              
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">{apt.patientName}</h3>
                  <p className="text-sm text-gray-500">{apt.reason}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <span className={`flex items-center gap-1 ${
                  apt.type === 'virtual' ? 'text-purple-600' : 'text-blue-600'
                }`}>
                  {apt.type === 'virtual' ? (
                    <><Video className="w-4 h-4" /> Virtual</>
                  ) : (
                    <><MapPin className="w-4 h-4" /> {apt.location}</>
                  )}
                </span>
              </div>

              {apt.status === 'in_progress' && (
                <button className="w-full mt-3 py-2 bg-green-500 text-white rounded-lg font-medium">
                  Continuar Consulta
                </button>
              )}
              
              {(apt.status === 'pending' || apt.status === 'confirmed') && (
                <button className="w-full mt-3 py-2 border border-green-500 text-green-600 rounded-lg font-medium">
                  Iniciar Consulta
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* FAB */}
      <button className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full shadow-lg flex items-center justify-center">
        <Plus className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
