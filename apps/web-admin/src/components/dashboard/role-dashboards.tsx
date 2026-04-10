"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { 
  NumberTicker, 
  AnimatedProgress, 
  StaggerContainer, 
  StaggerItem, 
  BadgePulse,
  AnimatedListItem,
} from '@/components/ui/motion';
import { cn } from '@/lib/utils';
import {
  Users,
  Building2,
  Hospital,
  ArrowRightLeft,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Activity,
  FileText,
  Stethoscope,
  MapPin,
  ArrowRight,
  Plus,
  Sparkles,
  Shield,
  Zap,
} from 'lucide-react';
import { API_URL } from '@/lib/api';

// ============================================
// DASHBOARD PARA MEDICO DE CAP
// ============================================
export function MedicoCapDashboard() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [remisionesPendientes, setRemisionesPendientes] = useState<any[]>([]);
  const [pacientesHoy, setPacientesHoy] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  const fetchData = async () => {
    try {
      const [remisionesRes, citasRes] = await Promise.all([
        fetch(`${API_URL}/remisiones?estado=SOLICITADA`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/fhir/Appointment`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (remisionesRes.ok) {
        const data = await remisionesRes.json();
        setRemisionesPendientes(data.slice(0, 5));
      }

      if (citasRes.ok) {
        const data = await citasRes.json();
        setPacientesHoy(data.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header - Premium gradient */}
      <motion.div 
        className="relative overflow-hidden bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-600 rounded-2xl p-5 sm:p-7 text-white"
        initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.15),transparent)]" />
        <div className="absolute inset-0 bg-dot-grid opacity-10" />
        <motion.div
          className="absolute top-0 right-0 w-60 h-60 bg-white/[0.08] rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], x: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        <div className="relative z-10 flex items-center gap-4">
          <motion.div 
            className="p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/10"
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <Building2 className="h-7 w-7" />
          </motion.div>
          <div>
            <motion.h1 
              className="text-xl sm:text-2xl font-bold"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              Centro de Atencion Primaria
            </motion.h1>
            <motion.p 
              className="text-sm text-cyan-100/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Dr. {user?.name} - {user?.specialty}
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions - Animated cards */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { href: '/dashboard/remisiones/nueva', icon: ArrowRightLeft, title: 'Nueva Remision', desc: 'Remitir paciente a IPS', color: 'indigo' },
          { href: '/dashboard/patients', icon: Users, title: 'Mis Pacientes', desc: 'Ver pacientes asignados', color: 'blue' },
          { href: '/dashboard/appointments', icon: Calendar, title: 'Agenda del Dia', desc: 'Ver citas programadas', color: 'emerald' },
        ].map((action) => {
          const colorMap: Record<string, { bg: string; iconBg: string; title: string; desc: string; hover: string }> = {
            indigo: { bg: 'from-indigo-50/80 to-indigo-100/40', iconBg: 'bg-gradient-to-br from-indigo-500 to-indigo-600', title: 'text-indigo-900', desc: 'text-indigo-600/70', hover: 'hover:shadow-indigo-500/10' },
            blue: { bg: 'from-blue-50/80 to-blue-100/40', iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600', title: 'text-blue-900', desc: 'text-blue-600/70', hover: 'hover:shadow-blue-500/10' },
            emerald: { bg: 'from-emerald-50/80 to-emerald-100/40', iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', title: 'text-emerald-900', desc: 'text-emerald-600/70', hover: 'hover:shadow-emerald-500/10' },
          };
          const colors = colorMap[action.color];
          
          return (
            <StaggerItem key={action.href}>
              <Link href={action.href}>
                <motion.div
                  className={cn(
                    'relative overflow-hidden rounded-2xl border border-white/60 bg-gradient-to-br backdrop-blur-sm p-5 cursor-pointer group',
                    colors.bg, colors.hover, 'hover:shadow-lg'
                  )}
                  whileHover={{ y: -4, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-3.5">
                    <motion.div 
                      className={cn('p-2.5 rounded-xl shadow-lg', colors.iconBg)}
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                    >
                      <action.icon className="h-5 w-5 text-white" />
                    </motion.div>
                    <div>
                      <p className={cn('font-semibold text-sm', colors.title)}>{action.title}</p>
                      <p className={cn('text-xs', colors.desc)}>{action.desc}</p>
                    </div>
                  </div>
                </motion.div>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {/* Pending Referrals - Premium list */}
      <motion.div
        className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100/60">
          <div className="flex items-center gap-3">
            <motion.div className="p-2 bg-amber-50 rounded-xl" whileHover={{ scale: 1.1 }}>
              <Clock className="h-4 w-4 text-amber-600" />
            </motion.div>
            <h3 className="text-sm font-semibold text-gray-900">Remisiones Pendientes de Aprobacion</h3>
          </div>
          <Link href="/dashboard/remisiones">
            <motion.div 
              className="flex items-center gap-1 text-xs text-blue-600 font-medium hover:text-blue-700"
              whileHover={{ x: 2 }}
            >
              Ver todas <ArrowRight className="h-3 w-3" />
            </motion.div>
          </Link>
        </div>
        <div className="p-4 sm:p-5">
          {remisionesPendientes.length === 0 ? (
            <motion.div 
              className="py-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-5 w-5 text-gray-300" />
              </div>
              <p className="text-sm text-gray-400">No hay remisiones pendientes</p>
            </motion.div>
          ) : (
            <div className="space-y-2">
              {remisionesPendientes.map((rem: any, index: number) => (
                <AnimatedListItem key={rem.id} index={index}>
                  <div className="flex items-center justify-between p-3 bg-gray-50/60 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-900">
                          {rem.patient?.firstName} {rem.patient?.lastName}
                        </p>
                        <p className="text-xs text-gray-400">{rem.diagnostico}</p>
                      </div>
                    </div>
                    <span className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-md',
                      rem.prioridad === 'urgente' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                    )}>
                      {rem.prioridad}
                    </span>
                  </div>
                </AnimatedListItem>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ============================================
// DASHBOARD PARA DIRECTOR DE IPS
// ============================================
export function DirectorIpsDashboard() {
  const { token, user } = useAuth();
  const [remisionesEntrantes, setRemisionesEntrantes] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  const fetchData = async () => {
    try {
      const [remisionesRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/remisiones`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/remisiones/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (remisionesRes.ok) {
        const data = await remisionesRes.json();
        setRemisionesEntrantes(data.filter((r: any) => 
          r.estado === 'APROBADA' || r.estado === 'EN_PROCESO'
        ).slice(0, 5));
      }

      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    { title: 'Remisiones Entrantes', value: remisionesEntrantes.length, icon: ArrowRightLeft, color: 'amber' },
    { title: 'Urgentes', value: remisionesEntrantes.filter((r: any) => r.prioridad === 'urgente').length, icon: AlertTriangle, color: 'red' },
    { title: 'Completadas Hoy', value: stats?.porEstado?.find((s: any) => s.estado === 'COMPLETADA')?._count || 0, icon: CheckCircle2, color: 'emerald' },
    { title: 'Tiempo Promedio', value: stats?.tiempoPromedioAtencionDias || 0, icon: Clock, color: 'blue', suffix: ' dias' },
  ];

  const kpiColors: Record<string, { bg: string; iconBg: string; text: string }> = {
    amber: { bg: 'from-amber-50/80 to-amber-100/40', iconBg: 'bg-gradient-to-br from-amber-500 to-amber-600', text: 'text-amber-900' },
    red: { bg: 'from-red-50/80 to-red-100/40', iconBg: 'bg-gradient-to-br from-red-500 to-red-600', text: 'text-red-900' },
    emerald: { bg: 'from-emerald-50/80 to-emerald-100/40', iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', text: 'text-emerald-900' },
    blue: { bg: 'from-blue-50/80 to-blue-100/40', iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600', text: 'text-blue-900' },
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <motion.div 
        className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-600 rounded-2xl p-5 sm:p-7 text-white"
        initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6 }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.15),transparent)]" />
        <div className="absolute inset-0 bg-dot-grid opacity-10" />
        <motion.div
          className="absolute top-0 right-0 w-60 h-60 bg-white/[0.08] rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        
        <div className="relative z-10 flex items-center gap-4">
          <motion.div 
            className="p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/10"
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <Hospital className="h-7 w-7" />
          </motion.div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Institucion Prestadora de Servicios</h1>
            <p className="text-sm text-purple-100/80">Director: {user?.name}</p>
          </div>
        </div>
      </motion.div>

      {/* KPIs Grid */}
      <StaggerContainer className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi, index) => {
          const colors = kpiColors[kpi.color];
          return (
            <StaggerItem key={kpi.title}>
              <motion.div
                className={cn(
                  'relative overflow-hidden rounded-2xl bg-gradient-to-br border border-white/60 backdrop-blur-sm p-4',
                  colors.bg
                )}
                whileHover={{ y: -3, transition: { duration: 0.3 } }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] text-gray-500 font-medium">{kpi.title}</p>
                    <p className={cn('text-2xl font-bold mt-1', colors.text)}>
                      <NumberTicker value={kpi.value} delay={0.3 + index * 0.1} />
                      {kpi.suffix || ''}
                    </p>
                  </div>
                  <motion.div 
                    className={cn('p-2 rounded-xl shadow-lg', colors.iconBg)}
                    whileHover={{ scale: 1.1 }}
                  >
                    <kpi.icon className="h-4 w-4 text-white" />
                  </motion.div>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {/* Incoming referrals */}
      <motion.div
        className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100/60">
          <div className="flex items-center gap-3">
            <motion.div className="p-2 bg-purple-50 rounded-xl" whileHover={{ scale: 1.1 }}>
              <ArrowRightLeft className="h-4 w-4 text-purple-600" />
            </motion.div>
            <h3 className="text-sm font-semibold text-gray-900">Pacientes Remitidos a esta IPS</h3>
          </div>
          <Link href="/dashboard/remisiones">
            <motion.div 
              className="flex items-center gap-1 text-xs text-blue-600 font-medium"
              whileHover={{ x: 2 }}
            >
              Ver todas <ArrowRight className="h-3 w-3" />
            </motion.div>
          </Link>
        </div>
        <div className="p-4 sm:p-5">
          {remisionesEntrantes.length === 0 ? (
            <div className="py-6 text-center">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-5 w-5 text-gray-300" />
              </div>
              <p className="text-sm text-gray-400">No hay remisiones entrantes</p>
            </div>
          ) : (
            <div className="space-y-2">
              {remisionesEntrantes.map((rem: any, index: number) => (
                <AnimatedListItem key={rem.id} index={index}>
                  <Link href={`/dashboard/remisiones/${rem.id}`}>
                    <motion.div 
                      className="flex items-center justify-between p-3.5 bg-gray-50/60 rounded-xl hover:bg-gray-50 transition-all cursor-pointer"
                      whileHover={{ x: 4 }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center',
                          rem.prioridad === 'urgente' ? 'bg-red-50' :
                          rem.prioridad === 'prioritario' ? 'bg-amber-50' : 'bg-blue-50'
                        )}>
                          <Stethoscope className={cn(
                            'h-5 w-5',
                            rem.prioridad === 'urgente' ? 'text-red-600' :
                            rem.prioridad === 'prioritario' ? 'text-amber-600' : 'text-blue-600'
                          )} />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-900">
                            {rem.patient?.firstName} {rem.patient?.lastName}
                          </p>
                          <p className="text-xs text-gray-400">{rem.especialidadRequerida}</p>
                          <p className="text-[10px] text-gray-300 flex items-center gap-1 mt-0.5">
                            <Building2 className="h-2.5 w-2.5" />
                            Desde: {rem.capOrigen?.nombre}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={cn(
                          'text-[10px] font-bold px-2 py-0.5 rounded-md',
                          rem.prioridad === 'urgente' ? 'bg-red-500 text-white' :
                          rem.prioridad === 'prioritario' ? 'bg-amber-500 text-white' : 
                          'bg-gray-100 text-gray-600'
                        )}>
                          {rem.prioridad.toUpperCase()}
                        </span>
                        <p className="text-[10px] text-gray-400 mt-1.5">
                          {rem.estado === 'APROBADA' ? 'Pendiente atencion' : 'En proceso'}
                        </p>
                      </div>
                    </motion.div>
                  </Link>
                </AnimatedListItem>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ============================================
// DASHBOARD PARA ADMINISTRADOR
// ============================================
export function AdminDashboard() {
  const { token } = useAuth();
  const [globalStats, setGlobalStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  const fetchData = async () => {
    try {
      const [kpisRes, remisionesStatsRes, capsRes, ipsRes] = await Promise.all([
        fetch(`${API_URL}/dashboard/kpis`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/remisiones/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/caps/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/ips/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const data: any = {};
      if (kpisRes.ok) data.kpis = await kpisRes.json();
      if (remisionesStatsRes.ok) data.remisiones = await remisionesStatsRes.json();
      if (capsRes.ok) data.caps = await capsRes.json();
      if (ipsRes.ok) data.ips = await ipsRes.json();

      setGlobalStats(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    { title: 'Total Pacientes', value: globalStats?.kpis?.totalPatients || 0, icon: Users, color: 'blue' },
    { title: 'CAPs Activos', value: globalStats?.caps?.totalCaps || 0, icon: Building2, color: 'cyan' },
    { title: 'IPS Registradas', value: globalStats?.ips?.totalIps || 0, icon: Hospital, color: 'purple' },
    { title: 'Remisiones Activas', value: globalStats?.remisiones?.total || 0, icon: ArrowRightLeft, color: 'indigo' },
  ];

  const kpiColors: Record<string, { bg: string; iconBg: string; text: string }> = {
    blue: { bg: 'from-blue-50/80 to-blue-100/40', iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600', text: 'text-blue-900' },
    cyan: { bg: 'from-cyan-50/80 to-cyan-100/40', iconBg: 'bg-gradient-to-br from-cyan-500 to-cyan-600', text: 'text-cyan-900' },
    purple: { bg: 'from-purple-50/80 to-purple-100/40', iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600', text: 'text-purple-900' },
    indigo: { bg: 'from-indigo-50/80 to-indigo-100/40', iconBg: 'bg-gradient-to-br from-indigo-500 to-indigo-600', text: 'text-indigo-900' },
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Admin - Premium dark */}
      <motion.div 
        className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 rounded-2xl p-5 sm:p-7 text-white"
        initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6 }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent)]" />
        <div className="absolute inset-0 bg-dot-grid opacity-10" />
        <motion.div
          className="absolute top-0 right-0 w-60 h-60 bg-indigo-500/[0.08] rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-4">
            <motion.div 
              className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <Activity className="h-7 w-7" />
            </motion.div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Panel de Administracion</h1>
              <p className="text-sm text-gray-300/80">Vista global del sistema SASSC</p>
            </div>
          </div>
          <motion.div
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 backdrop-blur-sm rounded-lg border border-emerald-500/20 w-fit"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-300">Sistema Operativo</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Global KPIs */}
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi, index) => {
          const colors = kpiColors[kpi.color];
          return (
            <StaggerItem key={kpi.title}>
              <motion.div
                className={cn(
                  'relative overflow-hidden rounded-2xl bg-gradient-to-br border border-white/60 backdrop-blur-sm p-4',
                  colors.bg
                )}
                whileHover={{ y: -3 }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] text-gray-500 font-medium">{kpi.title}</p>
                    <p className={cn('text-2xl font-bold mt-1', colors.text)}>
                      <NumberTicker value={kpi.value} delay={0.3 + index * 0.1} />
                    </p>
                  </div>
                  <motion.div 
                    className={cn('p-2 rounded-xl shadow-lg', colors.iconBg)}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    <kpi.icon className="h-4 w-4 text-white" />
                  </motion.div>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {/* Quick access grid */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { href: '/dashboard/caps', icon: Building2, title: 'Gestionar CAPs', desc: 'Centros de Atencion Primaria', color: 'cyan' },
          { href: '/dashboard/ips', icon: Hospital, title: 'Gestionar IPS', desc: 'Hospitales y Clinicas', color: 'purple' },
          { href: '/dashboard/remisiones', icon: ArrowRightLeft, title: 'Ver Remisiones', desc: 'Sistema de territorializacion', color: 'indigo' },
        ].map((item) => {
          const colorMap: Record<string, string> = {
            cyan: 'bg-cyan-50 hover:bg-cyan-100/50 text-cyan-600',
            purple: 'bg-purple-50 hover:bg-purple-100/50 text-purple-600',
            indigo: 'bg-indigo-50 hover:bg-indigo-100/50 text-indigo-600',
          };
          
          return (
            <StaggerItem key={item.href}>
              <Link href={item.href}>
                <motion.div
                  className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-sm p-5 cursor-pointer group hover:shadow-lg transition-all"
                  whileHover={{ y: -4, transition: { duration: 0.3 } }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-3.5">
                    <motion.div 
                      className={cn('p-2.5 rounded-xl transition-colors', colorMap[item.color])}
                      whileHover={{ scale: 1.1 }}
                    >
                      <item.icon className="h-5 w-5" />
                    </motion.div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </motion.div>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {/* System Alerts */}
      <AnimatePresence>
        {globalStats?.remisiones?.alertasPaseoMuerte > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="bg-red-50/80 backdrop-blur-sm rounded-2xl border border-red-200/60 p-4 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <motion.div
                className="p-2 bg-red-100 rounded-xl"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </motion.div>
              <div>
                <p className="font-semibold text-sm text-red-900">
                  Alerta: {globalStats.remisiones.alertasPaseoMuerte} remisiones con riesgo de "paseo de la muerte"
                </p>
                <p className="text-xs text-red-700/80 mt-0.5">
                  Pacientes con mas de 48 horas sin atencion despues de ser remitidos
                </p>
              </div>
              <BadgePulse color="bg-red-500" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
