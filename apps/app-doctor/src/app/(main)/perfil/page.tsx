'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Mail, 
  Phone, 
  Award,
  Building2,
  ChevronRight,
  LogOut,
  Settings,
  Bell,
  HelpCircle,
  Shield,
  FileText
} from 'lucide-react';

interface DoctorProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  specialty?: string;
  license?: string;
  role: string;
}

export default function PerfilPage() {
  const router = useRouter();
  const [user, setUser] = useState<DoctorProfile | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('doctor_user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('doctor_token');
    localStorage.removeItem('doctor_user');
    router.push('/login');
  };

  const menuItems = [
    { icon: FileText, label: 'Mis Consultas', href: '/consultas' },
    { icon: Award, label: 'Certificaciones', href: '/perfil/certificaciones' },
    { icon: Building2, label: 'Mi Centro de Salud', href: '/perfil/centro' },
    { icon: Bell, label: 'Notificaciones', href: '/perfil/notificaciones' },
    { icon: Settings, label: 'Configuración', href: '/perfil/configuracion' },
    { icon: HelpCircle, label: 'Ayuda y Soporte', href: '/ayuda' },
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
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 pt-12 pb-20">
        <h1 className="text-xl font-bold text-white mb-2">Mi Perfil</h1>
      </div>

      {/* Profile Card */}
      <div className="px-6 -mt-12">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800">
                Dr. {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-green-600 text-sm font-medium">
                {user ? getRoleLabel(user.role) : ''}
              </p>
            </div>
            <button className="p-2 bg-gray-100 rounded-full">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="p-3 bg-green-50 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Award className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-500">Licencia</span>
              </div>
              <p className="text-sm font-medium text-gray-800">
                {user?.license || 'MED-12345'}
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-500">Centro</span>
              </div>
              <p className="text-sm font-medium text-gray-800">
                CAP Centro
              </p>
            </div>
          </div>

          {/* Verification Status */}
          <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Estado de Verificación</p>
                  <p className="text-xs text-green-600">Verificado - Activo</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-6 mt-6">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {menuItems.map((item, index) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors ${
                index !== menuItems.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <div className="p-2 bg-gray-100 rounded-xl">
                <item.icon className="w-5 h-5 text-gray-600" />
              </div>
              <span className="flex-1 text-left font-medium text-gray-800">
                {item.label}
              </span>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>
      </div>

      {/* Logout Button */}
      <div className="px-6 mt-6 mb-8">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}
