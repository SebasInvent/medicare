"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { usePermissions } from '@/hooks/usePermissions';
import { KpiCards } from '@/components/dashboard/kpi-cards';
import { TodayAppointmentsTable } from '@/components/dashboard/today-appointments-table';
import { ActivityChart } from '@/components/dashboard/activity-chart';
import { CriticalStockWidget } from '@/components/dashboard/critical-stock-widget';
import { MedicoCapDashboard, DirectorIpsDashboard, AdminDashboard } from '@/components/dashboard/role-dashboards';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AnimatedGradientText,
  StaggerContainer,
  StaggerItem,
  GradientMesh,
  BentoGridItem,
} from '@/components/ui/motion';
import { 
  Users, 
  Calendar, 
  Pill, 
  Package, 
  FileCheck, 
  Activity,
  Stethoscope,
  ArrowRight,
  Scan,
  BarChart3,
  Shield,
  Sparkles,
  TrendingUp,
  Building2,
  Hospital,
  ArrowRightLeft,
  DollarSign,
  Heart,
  Zap,
} from 'lucide-react';

const moduleCards = [
  {
    title: 'Pacientes',
    description: 'Gestion territorializada de pacientes',
    icon: Users,
    href: '/dashboard/patients',
    gradient: 'from-blue-500 via-blue-600 to-indigo-600',
    iconColor: 'text-blue-600',
    bgAccent: 'bg-blue-50',
    hoverGlow: 'hover:shadow-blue-500/15',
    stats: 'Pacientes con CAP asignado',
    module: 'patients' as const,
  },
  {
    title: 'CAPs',
    description: 'Centros de Atencion Primaria',
    icon: Building2,
    href: '/dashboard/caps',
    gradient: 'from-sky-500 via-cyan-600 to-teal-600',
    iconColor: 'text-sky-600',
    bgAccent: 'bg-sky-50',
    hoverGlow: 'hover:shadow-sky-500/15',
    stats: 'Puerta de entrada al sistema',
    badge: 'Reforma',
  },
  {
    title: 'IPS',
    description: 'Hospitales y Clinicas',
    icon: Hospital,
    href: '/dashboard/ips',
    gradient: 'from-purple-500 via-violet-600 to-indigo-600',
    iconColor: 'text-purple-600',
    bgAccent: 'bg-purple-50',
    hoverGlow: 'hover:shadow-purple-500/15',
    stats: 'Atencion especializada',
    badge: 'Reforma',
  },
  {
    title: 'Remisiones',
    description: 'Sistema CAP a IPS territorializado',
    icon: ArrowRightLeft,
    href: '/dashboard/remisiones',
    gradient: 'from-indigo-500 via-blue-600 to-cyan-600',
    iconColor: 'text-indigo-600',
    bgAccent: 'bg-indigo-50',
    hoverGlow: 'hover:shadow-indigo-500/15',
    stats: 'Evitar paseo de la muerte',
    badge: 'Reforma',
  },
  {
    title: 'Citas',
    description: 'Programacion y gestion de citas medicas',
    icon: Calendar,
    href: '/dashboard/appointments',
    gradient: 'from-emerald-500 via-green-600 to-teal-600',
    iconColor: 'text-emerald-600',
    bgAccent: 'bg-emerald-50',
    hoverGlow: 'hover:shadow-emerald-500/15',
    stats: 'Gestionar agenda',
    module: 'appointments' as const,
  },
  {
    title: 'Laboratorio',
    description: 'Ordenes y resultados de examenes clinicos',
    icon: Activity,
    href: '/dashboard/laboratory',
    gradient: 'from-cyan-500 via-sky-600 to-blue-600',
    iconColor: 'text-cyan-600',
    bgAccent: 'bg-cyan-50',
    hoverGlow: 'hover:shadow-cyan-500/15',
    stats: 'Gestionar ordenes',
    module: 'laboratory' as const,
  },
  {
    title: 'Imagenes Diagnosticas',
    description: 'Radiologia y estudios imagenologicos',
    icon: Scan,
    href: '/dashboard/imaging',
    gradient: 'from-indigo-500 via-purple-600 to-violet-600',
    iconColor: 'text-indigo-600',
    bgAccent: 'bg-indigo-50',
    hoverGlow: 'hover:shadow-indigo-500/15',
    stats: 'Gestionar estudios',
    module: 'imaging' as const,
  },
  {
    title: 'Farmacia',
    description: 'Dispensacion de medicamentos prescritos',
    icon: Pill,
    href: '/dashboard/pharmacy',
    gradient: 'from-purple-500 via-fuchsia-600 to-pink-600',
    iconColor: 'text-purple-600',
    bgAccent: 'bg-purple-50',
    hoverGlow: 'hover:shadow-purple-500/15',
    stats: 'Dispensar medicamentos',
    module: 'prescriptions' as const,
  },
  {
    title: 'Financiero (ADRES)',
    description: 'Pagos directos a IPS',
    icon: DollarSign,
    href: '/dashboard/financiero',
    gradient: 'from-emerald-500 via-green-600 to-lime-600',
    iconColor: 'text-emerald-600',
    bgAccent: 'bg-emerald-50',
    hoverGlow: 'hover:shadow-emerald-500/15',
    stats: 'Gestion de UPC',
    badge: 'Reforma',
  },
  {
    title: 'Modelo Preventivo',
    description: 'Programas de prevencion y seguimiento',
    icon: Heart,
    href: '/dashboard/preventivo',
    gradient: 'from-rose-500 via-pink-600 to-red-600',
    iconColor: 'text-rose-600',
    bgAccent: 'bg-rose-50',
    hoverGlow: 'hover:shadow-rose-500/15',
    stats: 'Salud poblacional',
    badge: 'Reforma',
  },
  {
    title: 'Analytics',
    description: 'Metricas y analisis del sistema',
    icon: BarChart3,
    href: '/dashboard/analytics',
    gradient: 'from-violet-500 via-purple-600 to-fuchsia-600',
    iconColor: 'text-violet-600',
    bgAccent: 'bg-violet-50',
    hoverGlow: 'hover:shadow-violet-500/15',
    stats: 'Ver reportes',
    module: 'analytics' as const,
  },
  {
    title: 'Usuarios y Roles',
    description: 'Gestion de usuarios y permisos',
    icon: Shield,
    href: '/dashboard/users',
    gradient: 'from-slate-700 via-gray-800 to-zinc-900',
    iconColor: 'text-slate-700',
    bgAccent: 'bg-slate-50',
    hoverGlow: 'hover:shadow-slate-500/15',
    stats: 'Administrar accesos',
    badge: 'Admin',
    module: 'users' as const,
  },
];

export default function DashboardPage() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const { canView } = usePermissions();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const visibleModules = moduleCards.filter(module => {
    if (!module.module) return true;
    return canView(module.module);
  });

  const renderRoleDashboard = () => {
    const role = user?.role?.toUpperCase();
    
    switch (role) {
      case 'MEDICO_CAP':
      case 'MEDICO':
        return <MedicoCapDashboard />;
      case 'DIRECTOR_IPS':
      case 'DIRECTOR':
        return <DirectorIpsDashboard />;
      case 'ADMIN':
      case 'ADMINISTRADOR':
        return <AdminDashboard />;
      default:
        return null;
    }
  };

  const roleDashboard = renderRoleDashboard();

  if (roleDashboard) {
    return (
      <ProtectedRoute>
        <div className="container mx-auto px-2 sm:px-4 lg:px-8 py-4 lg:py-8">
          {roleDashboard}
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-2 sm:px-4 lg:px-6 py-4 lg:py-6 space-y-6 lg:space-y-8">
        
        {/* Hero Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-6 sm:p-8 text-white"
        >
          {/* Background effects */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.3),transparent)]" />
          <div className="absolute inset-0 bg-dot-grid opacity-20" />
          <motion.div
            className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1], x: [0, 20, 0], y: [0, -15, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-0 left-0 w-60 h-60 bg-gradient-to-br from-purple-400/15 to-pink-400/15 rounded-full blur-3xl"
            animate={{ scale: [1, 1.15, 1], x: [0, -10, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          
          <div className="relative z-10">
            <motion.div 
              className="flex items-center gap-2 mb-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span className="text-xs font-medium text-blue-100">Sistema SASSC v2.0</span>
              </div>
            </motion.div>
            
            <motion.h1 
              className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Bienvenido al Dashboard
            </motion.h1>
            <motion.p 
              className="text-sm sm:text-base text-blue-200/80 max-w-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Software Anticorrupcion Sistema Salud Colombiano. Panel de control integral.
            </motion.p>
            
            {/* Quick stat pills */}
            <motion.div 
              className="flex flex-wrap gap-2 mt-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {[
                { label: 'En Linea', icon: Zap, color: 'from-emerald-400 to-green-400' },
                { label: '12 Modulos', icon: Activity, color: 'from-blue-400 to-cyan-400' },
                { label: 'Biometria Activa', icon: Shield, color: 'from-purple-400 to-violet-400' },
              ].map((pill, i) => (
                <motion.div
                  key={pill.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.07] backdrop-blur-sm rounded-lg border border-white/10"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.1, type: 'spring', stiffness: 300 }}
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.12)' }}
                >
                  <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${pill.color}`} />
                  <span className="text-xs font-medium text-white/80">{pill.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* KPIs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <KpiCards />
        </motion.div>

        {/* Module Grid - Bento Style */}
        <div>
          <motion.div
            className="flex items-center gap-3 mb-4"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900">Modulos del Sistema</h3>
            <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
          </motion.div>

          <StaggerContainer className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {visibleModules.map((module, index) => {
              const Icon = module.icon;
              return (
                <StaggerItem key={module.title}>
                  <Link href={module.href}>
                    <motion.div
                      className={`group relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-100/80 shadow-sm transition-all cursor-pointer ${module.hoverGlow}`}
                      whileHover={{ 
                        y: -6, 
                        boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.08)',
                        transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* Spotlight hover effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(400px_circle_at_var(--mouse-x,50%)_var(--mouse-y,50%),rgba(99,102,241,0.06),transparent_60%)]" />
                      
                      {/* Badge */}
                      {module.badge && (
                        <motion.div 
                          className="absolute top-3 right-3 z-10"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.5 + index * 0.05, type: 'spring', stiffness: 300 }}
                        >
                          <span className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg shadow-blue-500/20">
                            {module.badge}
                          </span>
                        </motion.div>
                      )}

                      <div className="relative z-10 p-4 sm:p-5">
                        <div className="flex items-start gap-4">
                          <motion.div 
                            className={`${module.bgAccent} p-2.5 rounded-xl shadow-sm`}
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: 'spring', stiffness: 400 }}
                          >
                            <Icon className={`h-5 w-5 ${module.iconColor}`} />
                          </motion.div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-[15px] font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                              {module.title}
                            </h4>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                              {module.description}
                            </p>
                          </div>
                          <motion.div
                            className="mt-1"
                            initial={{ x: 0, opacity: 0.4 }}
                            whileHover={{ x: 0, opacity: 1 }}
                          >
                            <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                          </motion.div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-gray-100/60">
                          <p className="text-[11px] text-gray-400 font-medium">{module.stats}</p>
                        </div>
                      </div>

                      {/* Bottom gradient accent line */}
                      <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${module.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    </motion.div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>

        {/* Charts and Widgets - Bento Grid */}
        <motion.div 
          className="grid gap-4 sm:gap-5 grid-cols-1 md:grid-cols-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <motion.div 
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden hover-lift"
            whileHover={{ boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.06)' }}
          >
            <ActivityChart />
          </motion.div>
          <motion.div 
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden hover-lift"
            whileHover={{ boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.06)' }}
          >
            <CriticalStockWidget />
          </motion.div>
        </motion.div>

        {/* Today's Appointments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                Citas de Hoy
              </h2>
              <motion.div
                className="p-1.5 bg-blue-50 rounded-lg"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Calendar className="h-4 w-4 text-blue-600" />
              </motion.div>
              <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden hover-lift">
            <TodayAppointmentsTable />
          </div>
        </motion.div>
      </div>
    </ProtectedRoute>
  );
}
