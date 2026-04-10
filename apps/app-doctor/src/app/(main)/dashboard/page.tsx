'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  Calendar, 
  Clock, 
  Video,
  Bell,
  ChevronRight,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Brain
} from 'lucide-react';

interface DoctorUser {
  firstName: string;
  lastName: string;
  specialty?: string;
  role: string;
}

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  type: 'presencial' | 'virtual';
  status: 'pending' | 'in_progress' | 'completed';
}

interface TriageAlert {
  id: string;
  patientName: string;
  riskLevel: 'HIGH' | 'CRITICAL';
  symptoms: string;
  time: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<DoctorUser | null>(null);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('doctor_user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Buenos días');
    else if (hour < 18) setGreeting('Buenas tardes');
    else setGreeting('Buenas noches');
  }, []);

  const todayAppointments: Appointment[] = [
    { id: '1', patientName: 'María García', time: '9:00 AM', type: 'presencial', status: 'completed' },
    { id: '2', patientName: 'Juan Pérez', time: '10:30 AM', type: 'virtual', status: 'in_progress' },
    { id: '3', patientName: 'Ana López', time: '11:30 AM', type: 'presencial', status: 'pending' },
    { id: '4', patientName: 'Carlos Ruiz', time: '2:00 PM', type: 'virtual', status: 'pending' },
  ];

  const triageAlerts: TriageAlert[] = [
    { id: '1', patientName: 'Roberto Sánchez', riskLevel: 'CRITICAL', symptoms: 'Dolor torácico severo', time: 'Hace 5 min' },
    { id: '2', patientName: 'Laura Martínez', riskLevel: 'HIGH', symptoms: 'Dificultad respiratoria', time: 'Hace 15 min' },
  ];

  const stats = [
    { label: 'Pacientes Hoy', value: 12, icon: Users, color: 'bg-blue-500' },
    { label: 'Citas Pendientes', value: 5, icon: Calendar, color: 'bg-green-500' },
    { label: 'Consultas Virtuales', value: 3, icon: Video, color: 'bg-purple-500' },
    { label: 'Triages Urgentes', value: 2, icon: AlertTriangle, color: 'bg-red-500' },
  ];

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      'MEDICO_CAP': 'Médico General - CAP',
      'ESPECIALISTA_IPS': 'Médico Especialista - IPS',
      'MEDICO_TELEHEALTH': 'Médico Telemedicina',
      'ENFERMERO_CAP': 'Enfermero(a) - CAP',
      'DOCTOR': 'Médico',
    };
    return labels[role] || role;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Responsive */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6 sm:pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-green-100 text-sm">{greeting}</p>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                Dr. {user?.lastName || 'Doctor'}
              </h1>
              <p className="text-green-100 text-xs sm:text-sm">{user ? getRoleLabel(user.role) : ''}</p>
            </div>
            <button className="relative p-2 sm:p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors lg:hidden">
              <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              {triageAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 rounded-full text-white text-[10px] sm:text-xs flex items-center justify-center">
                  {triageAlerts.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stats Grid - Responsive */}
        <div className="-mt-3 sm:-mt-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className={`p-2 sm:p-3 ${stat.color} rounded-lg`}>
                    <stat.icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">{stat.value}</p>
                    <p className="text-[10px] sm:text-xs lg:text-sm text-gray-500">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Grid - Responsive */}
        <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left Column - Appointments */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Triage Alerts */}
            {triageAlerts.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800">Alertas de Triage</h2>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">Ver todas</button>
                </div>
                <div className="space-y-2">
                  {triageAlerts.map((alert) => (
                    <div 
                      key={alert.id}
                      className={`p-3 sm:p-4 rounded-xl cursor-pointer hover:shadow-md transition-shadow ${
                        alert.riskLevel === 'CRITICAL' ? 'bg-red-50 border border-red-200' : 'bg-orange-50 border border-orange-200'
                      }`}
                    >
                      <div className="flex items-start gap-2 sm:gap-3">
                        <div className={`p-1.5 sm:p-2 rounded-lg ${
                          alert.riskLevel === 'CRITICAL' ? 'bg-red-500' : 'bg-orange-500'
                        }`}>
                          <Brain className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-medium text-gray-800 text-sm sm:text-base truncate">{alert.patientName}</h3>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap ${
                              alert.riskLevel === 'CRITICAL' 
                                ? 'bg-red-500 text-white' 
                                : 'bg-orange-500 text-white'
                            }`}>
                              {alert.riskLevel === 'CRITICAL' ? 'Crítico' : 'Alto'}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-gray-600 mt-1">{alert.symptoms}</p>
                          <p className="text-[10px] sm:text-xs text-gray-400 mt-1">{alert.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Today's Appointments */}
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <h2 className="text-base sm:text-lg font-semibold text-gray-800">Citas de Hoy</h2>
                <button 
                  onClick={() => router.push('/agenda')}
                  className="text-green-600 text-sm font-medium hover:text-green-700"
                >
                  Ver agenda
                </button>
              </div>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {todayAppointments.map((apt, index) => (
                  <div 
                    key={apt.id}
                    className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      index !== todayAppointments.length - 1 ? 'border-b border-gray-100' : ''
                    }`}
                  >
                    <div className={`w-1 h-10 sm:h-12 rounded-full ${
                      apt.status === 'completed' ? 'bg-gray-300' :
                      apt.status === 'in_progress' ? 'bg-green-500' : 'bg-blue-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-800 text-sm sm:text-base truncate">{apt.patientName}</h3>
                      <div className="flex items-center gap-1 sm:gap-2 mt-1 flex-wrap">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                          <span className="text-xs sm:text-sm text-gray-500">{apt.time}</span>
                        </div>
                        <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs ${
                          apt.type === 'virtual' 
                            ? 'bg-purple-100 text-purple-600' 
                            : 'bg-blue-100 text-blue-600'
                        }`}>
                          {apt.type === 'virtual' ? 'Virtual' : 'Presencial'}
                        </span>
                      </div>
                    </div>
                    {apt.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    ) : apt.status === 'in_progress' ? (
                      <button className="px-2 sm:px-3 py-1 sm:py-1.5 bg-green-500 text-white text-xs sm:text-sm rounded-lg whitespace-nowrap">
                        En curso
                      </button>
                    ) : (
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Quick Actions & Stats */}
          <div className="lg:col-span-1 space-y-4 sm:space-y-6">
            {/* Quick Actions */}
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 sm:mb-3">Acciones Rápidas</h2>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-3">
                <button 
                  onClick={() => router.push('/consultas/nueva')}
                  className="p-3 sm:p-4 bg-green-500 text-white rounded-xl text-center hover:bg-green-600 transition-colors"
                >
                  <Video className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2" />
                  <span className="font-medium text-xs sm:text-sm">Nueva Consulta Virtual</span>
                </button>
                <button 
                  onClick={() => router.push('/pacientes')}
                  className="p-3 sm:p-4 bg-white border border-gray-200 rounded-xl text-center hover:bg-gray-50 transition-colors"
                >
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 text-gray-600" />
                  <span className="font-medium text-xs sm:text-sm text-gray-800">Buscar Paciente</span>
                </button>
                <button 
                  onClick={() => router.push('/agenda')}
                  className="p-3 sm:p-4 bg-white border border-gray-200 rounded-xl text-center hover:bg-gray-50 transition-colors hidden lg:block"
                >
                  <Calendar className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 text-gray-600" />
                  <span className="font-medium text-xs sm:text-sm text-gray-800">Ver Agenda Completa</span>
                </button>
              </div>
            </div>

            {/* Desktop Only - Activity Summary */}
            <div className="hidden lg:block bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3">Resumen del Día</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Completadas</span>
                  <span className="font-semibold text-green-600">
                    {todayAppointments.filter(a => a.status === 'completed').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">En progreso</span>
                  <span className="font-semibold text-blue-600">
                    {todayAppointments.filter(a => a.status === 'in_progress').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Pendientes</span>
                  <span className="font-semibold text-orange-600">
                    {todayAppointments.filter(a => a.status === 'pending').length}
                  </span>
                </div>
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Total</span>
                    <span className="font-bold text-gray-800">{todayAppointments.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile bottom spacing */}
        <div className="h-6 sm:h-8 lg:hidden" />
      </div>
    </div>
  );
}
