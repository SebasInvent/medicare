'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Video, 
  Plus,
  ChevronRight,
  User,
  Filter
} from 'lucide-react';

interface Appointment {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  type: 'presencial' | 'virtual';
  location?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export default function CitasPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    // Mock data - en producción vendría del API
    const mockAppointments: Appointment[] = [
      {
        id: '1',
        doctorName: 'Dr. Carlos Mendoza',
        specialty: 'Medicina General',
        date: '2024-03-20',
        time: '10:00 AM',
        type: 'presencial',
        location: 'CAP Centro - Consultorio 3',
        status: 'scheduled',
      },
      {
        id: '2',
        doctorName: 'Dra. María García',
        specialty: 'Cardiología',
        date: '2024-03-25',
        time: '3:30 PM',
        type: 'virtual',
        status: 'scheduled',
      },
      {
        id: '3',
        doctorName: 'Dr. Juan Pérez',
        specialty: 'Dermatología',
        date: '2024-03-10',
        time: '11:00 AM',
        type: 'presencial',
        location: 'IPS Norte - Piso 2',
        status: 'completed',
      },
    ];
    setAppointments(mockAppointments);
  }, []);

  const upcomingAppointments = appointments.filter(a => a.status === 'scheduled');
  const pastAppointments = appointments.filter(a => a.status !== 'scheduled');

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    };
    return date.toLocaleDateString('es-CO', options);
  };

  const AppointmentCard = ({ appointment }: { appointment: Appointment }) => (
    <div className="bg-white rounded-xl p-4 shadow-sm mb-3">
      <div className="flex items-start gap-3">
        <div className={`p-3 rounded-xl ${
          appointment.type === 'virtual' ? 'bg-green-100' : 'bg-blue-100'
        }`}>
          {appointment.type === 'virtual' 
            ? <Video className="w-5 h-5 text-green-600" />
            : <User className="w-5 h-5 text-blue-600" />
          }
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800">{appointment.doctorName}</h3>
          <p className="text-sm text-gray-500">{appointment.specialty}</p>
          
          <div className="mt-3 space-y-1">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(appointment.date)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{appointment.time}</span>
            </div>
            {appointment.location && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{appointment.location}</span>
              </div>
            )}
          </div>

          {appointment.status === 'scheduled' && (
            <div className="flex gap-2 mt-4">
              {appointment.type === 'virtual' && (
                <button className="flex-1 py-2 bg-green-500 text-white rounded-lg text-sm font-medium">
                  Unirse a Consulta
                </button>
              )}
              <button className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium">
                {appointment.type === 'virtual' ? 'Reprogramar' : 'Ver Detalles'}
              </button>
            </div>
          )}

          {appointment.status === 'completed' && (
            <div className="mt-3">
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                Completada
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-white">Mis Citas</h1>
          <button className="p-2 bg-white/20 rounded-full">
            <Filter className="w-5 h-5 text-white" />
          </button>
        </div>
        
        {/* Tabs */}
        <div className="flex bg-white/20 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'upcoming' 
                ? 'bg-white text-blue-600' 
                : 'text-white'
            }`}
          >
            Próximas ({upcomingAppointments.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'past' 
                ? 'bg-white text-blue-600' 
                : 'text-white'
            }`}
          >
            Historial ({pastAppointments.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {activeTab === 'upcoming' && (
          <>
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map(apt => (
                <AppointmentCard key={apt.id} appointment={apt} />
              ))
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  No tienes citas programadas
                </h3>
                <p className="text-gray-500 text-sm mb-6">
                  Agenda una cita con tu médico
                </p>
                <button
                  onClick={() => router.push('/citas/nueva')}
                  className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium"
                >
                  Agendar Cita
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'past' && (
          <>
            {pastAppointments.length > 0 ? (
              pastAppointments.map(apt => (
                <AppointmentCard key={apt.id} appointment={apt} />
              ))
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No hay citas anteriores</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* FAB - New Appointment */}
      <button
        onClick={() => router.push('/citas/nueva')}
        className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full shadow-lg flex items-center justify-center"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
