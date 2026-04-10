"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Package, CheckCircle2, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { AnimatedProgress, BadgePulse } from '@/components/ui/motion';
import useSWR from 'swr';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { API_URL } from '@/lib/api';
import { cn } from '@/lib/utils';

const fetcher = async (url: string, token: string) => {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Error al cargar stock');
  return res.json();
};

type InventoryItem = {
  id: string;
  medicationName: string;
  quantity: number;
  minQuantity: number;
  status: string;
};

export function CriticalStockWidget() {
  const { token } = useAuth();

  const { data: lowStock, isLoading } = useSWR<InventoryItem[]>(
    token ? `${API_URL}/fhir/Inventory/low-stock` : null,
    (url: string) => fetcher(url, token!)
  );

  if (isLoading) {
    return (
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gray-100 rounded-xl animate-pulse">
            <Package className="h-4 w-4 text-gray-300" />
          </div>
          <div className="space-y-1">
            <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-2 w-36 bg-gray-100 rounded animate-pulse" />
          </div>
        </div>
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-14 bg-gray-100/50 rounded-xl animate-pulse"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  const criticalItems = lowStock?.slice(0, 5) || [];

  return (
    <div className="p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <motion.div
            className="p-2 bg-orange-50 rounded-xl"
            whileHover={{ scale: 1.1, rotate: -5 }}
          >
            <Package className="h-4 w-4 text-orange-600" />
          </motion.div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              Stock Critico
              {criticalItems.length > 0 && (
                <motion.span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-50 text-red-600 text-[10px] font-bold rounded-md"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <BadgePulse color="bg-red-500" className="w-1.5 h-1.5" />
                  {criticalItems.length}
                </motion.span>
              )}
            </h3>
            <p className="text-[11px] text-gray-400">Medicamentos con stock bajo</p>
          </div>
        </div>
        {lowStock && lowStock.length > 5 && (
          <Link href="/dashboard/inventory" className="flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-700 font-medium transition-colors">
            Ver todos <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>

      <AnimatePresence mode="wait">
        {criticalItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-8 text-center"
          >
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            </div>
            <p className="text-sm font-medium text-gray-900">Todo en orden</p>
            <p className="text-[11px] text-gray-400 mt-1">No hay alertas de stock</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {criticalItems.map((item, index) => {
              const percentage = Math.min((item.quantity / item.minQuantity) * 100, 100);
              const isCritical = percentage < 30;
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  transition={{ delay: index * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ x: 4, backgroundColor: isCritical ? 'rgba(254, 242, 242, 0.8)' : 'rgba(255, 251, 235, 0.8)' }}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer",
                    isCritical 
                      ? "bg-red-50/60 border-red-100/60" 
                      : "bg-amber-50/40 border-amber-100/40"
                  )}
                >
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <AlertTriangle className={cn("h-4 w-4", isCritical ? "text-red-500" : "text-amber-500")} />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-xs text-gray-900 truncate">{item.medicationName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <AnimatedProgress
                        value={item.quantity}
                        max={item.minQuantity}
                        delay={0.2 + index * 0.05}
                        className="h-1 flex-1"
                        barClassName={cn(
                          'bg-gradient-to-r',
                          isCritical ? 'from-red-500 to-red-400' : 'from-amber-500 to-amber-400'
                        )}
                      />
                      <span className="text-[10px] text-gray-400 tabular-nums whitespace-nowrap">
                        {item.quantity}/{item.minQuantity}
                      </span>
                    </div>
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded",
                    isCritical ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                  )}>
                    {isCritical ? 'Critico' : 'Bajo'}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
