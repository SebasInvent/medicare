"use client";

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserMenu } from '@/components/UserMenu';
import { NotificationsBell } from '@/components/dashboard/notifications-bell';
import { 
  Stethoscope, 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  Building2,
  ClipboardList,
  BarChart3,
  Shield,
  UserPlus,
  ScanFace,
  Hospital,
  ArrowRightLeft,
  Pill,
  FlaskConical,
  ImageIcon,
  DollarSign,
  Heart,
  Package,
  FileCheck,
  Activity,
  Scan,
  Menu,
  X,
  Brain,
  Video,
  BadgeCheck,
  Search,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const menuSections = [
  {
    title: 'Principal',
    items: [
      { 
        title: 'Dashboard', 
        href: '/dashboard', 
        icon: LayoutDashboard,
        description: 'Vista general del sistema',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        glowColor: 'shadow-blue-500/20',
      },
    ]
  },
  {
    title: 'Reforma de Salud',
    badge: 'Nuevo',
    items: [
      { 
        title: 'CAPs', 
        href: '/dashboard/caps', 
        icon: Building2,
        description: 'Centros de Atencion Primaria',
        color: 'text-cyan-600',
        bgColor: 'bg-cyan-50',
        glowColor: 'shadow-cyan-500/20',
      },
      { 
        title: 'IPS', 
        href: '/dashboard/ips', 
        icon: Hospital,
        description: 'Hospitales y Clinicas',
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        glowColor: 'shadow-purple-500/20',
      },
      { 
        title: 'Remisiones', 
        href: '/dashboard/remisiones', 
        icon: ArrowRightLeft,
        description: 'Sistema CAP a IPS',
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-50',
        glowColor: 'shadow-indigo-500/20',
      },
      { 
        title: 'Modelo Preventivo', 
        href: '/dashboard/preventivo', 
        icon: Heart,
        description: 'Programas de prevencion',
        color: 'text-rose-600',
        bgColor: 'bg-rose-50',
        glowColor: 'shadow-rose-500/20',
      },
      { 
        title: 'Financiero (ADRES)', 
        href: '/dashboard/financiero', 
        icon: DollarSign,
        description: 'Pagos directos a IPS',
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        glowColor: 'shadow-emerald-500/20',
      },
    ]
  },
  {
    title: 'Medicare IA',
    badge: 'IA',
    items: [
      { 
        title: 'Triage IA', 
        href: '/dashboard/triage', 
        icon: Brain,
        description: 'Evaluacion inteligente',
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        glowColor: 'shadow-purple-500/20',
      },
      { 
        title: 'Telemedicina', 
        href: '/dashboard/telehealth', 
        icon: Video,
        description: 'Videoconsultas',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        glowColor: 'shadow-blue-500/20',
      },
      { 
        title: 'Certificacion GIAT', 
        href: '/dashboard/giat', 
        icon: BadgeCheck,
        description: 'Acceso a tecnologia',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        glowColor: 'shadow-green-500/20',
      },
    ]
  },
  {
    title: 'Gestion Clinica',
    items: [
      { 
        title: 'Pacientes', 
        href: '/dashboard/patients', 
        icon: Users,
        description: 'Gestion territorializada',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        glowColor: 'shadow-blue-500/20',
      },
      { 
        title: 'Citas', 
        href: '/dashboard/appointments', 
        icon: Calendar,
        description: 'Agenda medica',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        glowColor: 'shadow-green-500/20',
      },
      { 
        title: 'Autorizaciones', 
        href: '/dashboard/authorizations', 
        icon: FileCheck,
        description: 'Gestion de autorizaciones',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        glowColor: 'shadow-red-500/20',
      },
    ]
  },
  {
    title: 'Servicios Diagnosticos',
    items: [
      { 
        title: 'Laboratorio', 
        href: '/dashboard/laboratory', 
        icon: FlaskConical,
        description: 'Ordenes y resultados',
        color: 'text-cyan-600',
        bgColor: 'bg-cyan-50',
        glowColor: 'shadow-cyan-500/20',
      },
      { 
        title: 'Imagenes Diagnosticas', 
        href: '/dashboard/imaging', 
        icon: Scan,
        description: 'Radiologia y estudios',
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-50',
        glowColor: 'shadow-indigo-500/20',
      },
    ]
  },
  {
    title: 'Farmacia e Inventario',
    items: [
      { 
        title: 'Farmacia', 
        href: '/dashboard/pharmacy', 
        icon: Pill,
        description: 'Dispensacion de medicamentos',
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        glowColor: 'shadow-purple-500/20',
      },
      { 
        title: 'Inventario', 
        href: '/dashboard/inventory', 
        icon: Package,
        description: 'Control de stock',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        glowColor: 'shadow-orange-500/20',
      },
    ]
  },
  {
    title: 'Administracion',
    items: [
      { 
        title: 'Reportes', 
        href: '/dashboard/reportes', 
        icon: BarChart3,
        description: 'Analytics y metricas',
        color: 'text-violet-600',
        bgColor: 'bg-violet-50',
        glowColor: 'shadow-violet-500/20',
      },
      { 
        title: 'Usuarios y Roles', 
        href: '/dashboard/users', 
        icon: Shield,
        description: 'Gestion de accesos',
        color: 'text-slate-600',
        bgColor: 'bg-slate-50',
        glowColor: 'shadow-slate-500/20',
      },
      { 
        title: 'Auditoria', 
        href: '/dashboard/auditoria', 
        icon: Shield,
        description: 'Trazabilidad y firmas',
        color: 'text-gray-600',
        bgColor: 'bg-gray-50',
        glowColor: 'shadow-gray-500/20',
      },
      { 
        title: 'Normativo', 
        href: '/dashboard/normativo', 
        icon: FileCheck,
        description: 'RIPS, MIPRES, Facturacion',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        glowColor: 'shadow-blue-500/20',
      },
    ]
  },
];

const bottomMenuItems = [
  { 
    title: 'Configuracion', 
    href: '/dashboard/settings', 
    icon: Settings,
    description: 'Ajustes del sistema'
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [pathname, isMobile]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/20 bg-dot-grid bg-noise">
      {/* Ambient background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/[0.07] to-cyan-400/[0.07] rounded-full blur-3xl animate-glow-pulse" />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-gradient-to-br from-purple-400/[0.05] to-pink-400/[0.05] rounded-full blur-3xl animate-glow-pulse animation-delay-2000" />
        <div className="absolute -bottom-40 right-1/3 w-[450px] h-[450px] bg-gradient-to-br from-indigo-400/[0.06] to-violet-400/[0.06] rounded-full blur-3xl animate-glow-pulse animation-delay-4000" />
      </div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Premium Glass */}
      <aside className={cn(
        "fixed left-0 top-0 z-50 h-screen glass-strong border-r border-white/20 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col",
        isMobile 
          ? (sidebarOpen ? "translate-x-0 w-72" : "-translate-x-full w-72") 
          : (sidebarOpen ? "w-72" : "w-[72px]")
      )}>
        {/* Logo Header - Premium gradient */}
        <div className="h-[72px] flex items-center justify-between px-4 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-3">
            <motion.div 
              className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/25"
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            >
              <Stethoscope className="h-5 w-5 text-white" />
            </motion.div>
            <AnimatePresence mode="wait">
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SASSC</h1>
                  <p className="text-[10px] text-gray-400 font-medium tracking-wide">Medicare Pro</p>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
          <motion.button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl hover:bg-gray-100/80 text-gray-400 hover:text-gray-600 transition-all"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </motion.button>
        </div>

        {/* Nav Sections - Scrollable */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 scrollbar-premium">
          {menuSections.map((section, sectionIdx) => (
            <div key={section.title} className={cn(sectionIdx > 0 && "mt-5")}>
              {/* Section Header */}
              <AnimatePresence mode="wait">
                {sidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 px-3 mb-1.5"
                  >
                    <h3 className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
                      {section.title}
                    </h3>
                    {section.badge && (
                      <motion.span 
                        className="px-1.5 py-0.5 text-[8px] font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-full"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        {section.badge}
                      </motion.span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Section Items */}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || 
                    (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
                  const isExactDashboard = item.href === '/dashboard' && pathname === '/dashboard';
                  const active = isActive || isExactDashboard;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block"
                    >
                      <motion.div
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-300 group relative",
                          active 
                            ? `${item.bgColor} shadow-sm ${item.glowColor} shadow-lg` 
                            : "hover:bg-gray-50/80"
                        )}
                        whileHover={!active ? { x: 4, backgroundColor: 'rgba(0,0,0,0.02)' } : undefined}
                        whileTap={{ scale: 0.98 }}
                      >
                        {/* Active Indicator - Animated */}
                        {active && (
                          <motion.div
                            layoutId="sidebar-active-indicator"
                            className={cn(
                              "absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 rounded-r-full",
                              item.color.replace('text-', 'bg-')
                            )}
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          />
                        )}
                        
                        {/* Icon with glow */}
                        <motion.div 
                          className={cn(
                            "p-1.5 rounded-lg transition-all duration-300",
                            active 
                              ? `${item.bgColor} ${item.color}` 
                              : "text-gray-400 group-hover:text-gray-600"
                          )}
                          whileHover={{ scale: 1.1 }}
                        >
                          <item.icon className="w-4 h-4" />
                        </motion.div>
                        
                        {/* Text */}
                        <AnimatePresence mode="wait">
                          {sidebarOpen && (
                            <motion.div
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -5 }}
                              transition={{ duration: 0.15 }}
                              className="flex-1 min-w-0"
                            >
                              <p className={cn(
                                "text-[13px] font-medium truncate",
                                active ? item.color : "text-gray-600 group-hover:text-gray-900"
                              )}>
                                {item.title}
                              </p>
                              <p className={cn(
                                "text-[10px] truncate leading-tight",
                                active ? "text-gray-500" : "text-gray-400"
                              )}>
                                {item.description}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Menu */}
        <div className="p-2.5 border-t border-white/10">
          {bottomMenuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl transition-all",
                    isActive 
                      ? "bg-gray-100 text-gray-900" 
                      : "text-gray-400 hover:bg-gray-50/80 hover:text-gray-600"
                  )}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={cn(
                    "p-1.5 rounded-lg",
                    isActive ? "bg-gray-200" : ""
                  )}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <AnimatePresence mode="wait">
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-[13px] font-medium"
                      >
                        {item.title}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Content */}
      <div className={cn(
        "transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] relative z-10",
        isMobile ? "ml-0" : (sidebarOpen ? "lg:ml-72" : "lg:ml-[72px]")
      )}>
        {/* Top Header - Glass Premium */}
        <header className="sticky top-0 z-30 glass-strong border-b border-white/10 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Hamburger - Mobile */}
                <motion.button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2 rounded-xl hover:bg-gray-100/80 text-gray-500"
                  whileTap={{ scale: 0.9 }}
                >
                  {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.button>
                {/* Mobile Logo */}
                <div className="lg:hidden flex items-center gap-2">
                  <div className="p-1.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-md shadow-blue-500/20">
                    <Stethoscope className="h-4 w-4 text-white" />
                  </div>
                  <span className="font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SASSC</span>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <NotificationsBell />
                <div className="hidden sm:block h-6 w-px bg-gray-200/50" />
                <UserMenu />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-61px)]">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
