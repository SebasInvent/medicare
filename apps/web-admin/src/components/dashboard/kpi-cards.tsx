'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, Stethoscope, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { API_URL } from '@/lib/api';
import { motion } from 'motion/react';
import { NumberTicker, AnimatedProgress } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

interface KpiData {
  totalPatients: number;
  appointmentsToday: number;
  activePractitioners: number;
}

export function KpiCards() {
  const { token } = useAuth();
  const [data, setData] = useState<KpiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    async function fetchKpis() {
      try {
        const response = await fetch(`${API_URL}/dashboard/kpis`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch KPIs');
        }
        const kpis = await response.json();
        setData(kpis);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchKpis();
  }, [token]);

  if (loading) {
    return (
      <div className="grid gap-3 sm:gap-4 lg:gap-5 grid-cols-1 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100/60 p-5 h-[140px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-3">
                <div className="h-3 w-24 bg-gray-200/80 rounded-full" />
                <div className="h-8 w-16 bg-gray-200/80 rounded-lg" />
                <div className="h-2 w-32 bg-gray-100/80 rounded-full" />
              </div>
              <div className="h-11 w-11 bg-gray-200/60 rounded-xl" />
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <motion.div 
        className="text-red-500 bg-red-50 rounded-2xl p-4 border border-red-100"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        Error: {error}
      </motion.div>
    );
  }

  const kpiCards = [
    {
      title: 'Total Pacientes',
      value: data?.totalPatients || 0,
      description: 'Registrados en el sistema',
      color: 'blue',
      icon: Users,
      trend: '+12%',
      trendUp: true,
      progress: 78,
    },
    {
      title: 'Citas Hoy',
      value: data?.appointmentsToday || 0,
      description: 'Programadas para hoy',
      color: 'emerald',
      icon: Calendar,
      trend: '+5%',
      trendUp: true,
      progress: 45,
    },
    {
      title: 'Profesionales Activos',
      value: data?.activePractitioners || 0,
      description: 'Disponibles ahora',
      color: 'purple',
      icon: Stethoscope,
      trend: '+3%',
      trendUp: true,
      progress: 62,
    },
  ];

  const colorClasses: Record<string, { 
    border: string; bg: string; iconBg: string; trend: string; 
    glow: string; progress: string; ring: string;
  }> = {
    blue: { 
      border: 'border-blue-100/60', 
      bg: 'from-white via-white to-blue-50/50', 
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600', 
      trend: 'text-blue-600 bg-blue-50',
      glow: 'shadow-blue-500/10',
      progress: 'from-blue-500 to-blue-400',
      ring: 'ring-blue-500/10',
    },
    emerald: { 
      border: 'border-emerald-100/60', 
      bg: 'from-white via-white to-emerald-50/50', 
      iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', 
      trend: 'text-emerald-600 bg-emerald-50',
      glow: 'shadow-emerald-500/10',
      progress: 'from-emerald-500 to-emerald-400',
      ring: 'ring-emerald-500/10',
    },
    purple: { 
      border: 'border-purple-100/60', 
      bg: 'from-white via-white to-purple-50/50', 
      iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600', 
      trend: 'text-purple-600 bg-purple-50',
      glow: 'shadow-purple-500/10',
      progress: 'from-purple-500 to-purple-400',
      ring: 'ring-purple-500/10',
    },
  };

  return (
    <div className="grid gap-3 sm:gap-4 lg:gap-5 grid-cols-1 sm:grid-cols-3">
      {kpiCards.map((kpi, index) => {
        const colors = colorClasses[kpi.color];
        const Icon = kpi.icon;
        
        return (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: index * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className={cn(
                'relative overflow-hidden rounded-2xl bg-gradient-to-br border backdrop-blur-sm',
                colors.border, colors.bg,
                'hover:shadow-xl transition-all duration-500 cursor-pointer group',
                colors.glow, 'hover:shadow-lg'
              )}
              whileHover={{ y: -4, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
            >
              {/* Spotlight overlay */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(300px_circle_at_70%_20%,rgba(99,102,241,0.04),transparent_60%)]" />
              
              <div className="relative z-10 p-4 sm:p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{kpi.title}</p>
                  </div>
                  <motion.div 
                    className={cn('p-2.5 rounded-xl shadow-lg', colors.iconBg)}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </motion.div>
                </div>

                <div className="flex items-end gap-2.5 mb-3">
                  <NumberTicker 
                    value={kpi.value} 
                    delay={0.3 + index * 0.15}
                    className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight"
                  />
                  <motion.span 
                    className={cn(
                      'text-[11px] font-semibold flex items-center gap-0.5 px-1.5 py-0.5 rounded-md mb-1',
                      kpi.trendUp ? colors.trend : 'text-red-600 bg-red-50'
                    )}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    {kpi.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {kpi.trend}
                  </motion.span>
                </div>

                <p className="text-[11px] text-gray-400 mb-3">{kpi.description}</p>

                <AnimatedProgress 
                  value={kpi.progress} 
                  delay={0.6 + index * 0.15}
                  className="h-1.5 bg-gray-100/80"
                  barClassName={cn('bg-gradient-to-r', colors.progress)}
                />
              </div>

              {/* Decorative gradient line at bottom */}
              <div className={cn('absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r opacity-60', colors.progress)} />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
