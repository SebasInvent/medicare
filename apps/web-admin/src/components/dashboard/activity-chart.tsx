"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'motion/react';
import { BarChart3, TrendingUp } from 'lucide-react';
import useSWR from 'swr';
import { useAuth } from '@/context/AuthContext';

const fetcher = async (url: string, token: string) => {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Error al cargar datos');
  return res.json();
};

export function ActivityChart() {
  const { token } = useAuth();

  const data = [
    { day: 'Lun', citas: 12, prescripciones: 8, dispensaciones: 6 },
    { day: 'Mar', citas: 15, prescripciones: 12, dispensaciones: 10 },
    { day: 'Mie', citas: 10, prescripciones: 7, dispensaciones: 5 },
    { day: 'Jue', citas: 18, prescripciones: 15, dispensaciones: 12 },
    { day: 'Vie', citas: 14, prescripciones: 11, dispensaciones: 9 },
    { day: 'Sab', citas: 8, prescripciones: 5, dispensaciones: 4 },
    { day: 'Dom', citas: 5, prescripciones: 3, dispensaciones: 2 },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 backdrop-blur-xl rounded-xl border border-gray-100/80 shadow-xl p-3">
          <p className="text-xs font-semibold text-gray-900 mb-1.5">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-xs py-0.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-gray-500">{entry.name}:</span>
              <span className="font-semibold text-gray-900">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <motion.div
            className="p-2 bg-violet-50 rounded-xl"
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <BarChart3 className="h-4 w-4 text-violet-600" />
          </motion.div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Actividad Semanal</h3>
            <p className="text-[11px] text-gray-400">Ultimos 7 dias</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 rounded-lg">
          <TrendingUp className="w-3 h-3 text-emerald-600" />
          <span className="text-[11px] font-semibold text-emerald-600">+15%</span>
        </div>
      </div>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} barCategoryGap="20%">
            <defs>
              <linearGradient id="citasGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818cf8" stopOpacity={1} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="prescGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={1} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="dispGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity={1} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis 
              dataKey="day" 
              tick={{ fontSize: 11, fill: '#94a3b8' }} 
              axisLine={false} 
              tickLine={false} 
            />
            <YAxis 
              tick={{ fontSize: 11, fill: '#94a3b8' }} 
              axisLine={false} 
              tickLine={false} 
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.04)', radius: 8 }} />
            <Legend 
              wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} 
              iconType="circle"
              iconSize={8}
            />
            <Bar dataKey="citas" fill="url(#citasGrad)" name="Citas" radius={[6, 6, 0, 0]} />
            <Bar dataKey="prescripciones" fill="url(#prescGrad)" name="Prescripciones" radius={[6, 6, 0, 0]} />
            <Bar dataKey="dispensaciones" fill="url(#dispGrad)" name="Dispensaciones" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
