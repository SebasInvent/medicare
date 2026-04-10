'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Brain, 
  Calendar, 
  Video, 
  FileText, 
  Bell, 
  ChevronRight,
  Heart,
  Activity,
  Shield,
  Clock,
  Pill,
  Stethoscope,
  Sparkles
} from 'lucide-react';
import { 
  motion, 
  AnimatePresence,
  StaggerContainer, 
  StaggerItem, 
  AnimatedCard, 
  GlassCard,
  TiltCard,
  MorphingBlob,
  SlideUp,
  FadeIn
} from '@/components/ui/motion';

interface User {
  firstName: string;
  lastName: string;
  giatLevel?: string;
}

export default function InicioPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [greeting, setGreeting] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Buenos días');
    else if (hour < 18) setGreeting('Buenas tardes');
    else setGreeting('Buenas noches');
  }, []);

  const quickActions = [
    { icon: Brain, title: 'Triage IA', description: 'Evalúa tus síntomas', color: 'bg-purple-500', href: '/triage' },
    { icon: Calendar, title: 'Agendar Cita', description: 'Reserva tu consulta', color: 'bg-blue-500', href: '/citas/nueva' },
    { icon: Video, title: 'Telemedicina', description: 'Consulta virtual', color: 'bg-green-500', href: '/telemedicina' },
    { icon: FileText, title: 'Historial', description: 'Ver mis consultas', color: 'bg-orange-500', href: '/historial' },
  ];

  const upcomingAppointments = [
    { id: '1', doctor: 'Dr. Carlos Mendoza', specialty: 'Medicina General', date: 'Hoy, 3:00 PM', type: 'Presencial' },
    { id: '2', doctor: 'Dra. Ana García', specialty: 'Cardiología', date: 'Mañana, 10:00 AM', type: 'Virtual' },
  ];

  const healthTips = [
    { icon: Heart, title: 'Mantente hidratado', description: 'Toma al menos 8 vasos de agua al día.', color: 'from-green-400 to-emerald-500' },
    { icon: Activity, title: 'Ejercicio diario', description: '30 minutos de actividad física mejoran tu salud.', color: 'from-blue-400 to-cyan-500' },
    { icon: Pill, title: 'Medicamentos', description: 'No olvides tomar tus medicamentos a tiempo.', color: 'from-purple-400 to-pink-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/20 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <MorphingBlob className="top-20 -right-20" colors="from-blue-400 to-cyan-400" size={400} />
        <MorphingBlob className="bottom-40 -left-20" colors="from-purple-400 to-pink-400" size={300} />
      </div>

      {/* Header - Animated */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative bg-gradient-to-r from-blue-500 via-blue-600 to-cyan-500 px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6 sm:pb-8"
      >
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="max-w-7xl mx-auto relative">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <p className="text-blue-100 text-sm flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                {greeting}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                {user?.firstName || 'Usuario'}
              </h1>
            </motion.div>
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="relative p-3 bg-white/20 backdrop-blur-sm rounded-2xl hover:bg-white/30 transition-colors"
            >
              <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-blue-500" 
              />
            </motion.button>
          </div>

          {/* GIAT Status Card - Glass Effect */}
          <GlassCard className="p-4 cursor-pointer" onClick={() => router.push('/giat')}>
            <div className="flex items-center gap-3">
              <motion.div 
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="p-2.5 bg-white/30 rounded-xl"
              >
                <Shield className="w-6 h-6 text-white" />
              </motion.div>
              <div className="flex-1">
                <p className="text-white/80 text-xs sm:text-sm">Estado GIAT</p>
                <p className="text-white font-semibold text-sm sm:text-base">
                  {user?.giatLevel || 'Verificación pendiente'}
                </p>
              </div>
              <motion.div whileHover={{ x: 5 }}>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </motion.div>
            </div>
          </GlassCard>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Quick Actions - Animated Grid */}
        <SlideUp delay={0.3} className="-mt-3 sm:-mt-4">
          <AnimatedCard className="p-4 sm:p-6" hover={false}>
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Acciones Rápidas</h2>
            <StaggerContainer className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {quickActions.map((action, index) => (
                <StaggerItem key={action.href}>
                  <TiltCard intensity={8}>
                    <motion.button
                      onClick={() => router.push(action.href)}
                      className="w-full flex flex-col items-center p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl hover:shadow-lg transition-all group border border-gray-100"
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <motion.div 
                        className={`p-3 sm:p-4 ${action.color} rounded-2xl mb-3 shadow-lg`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                      >
                        <action.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </motion.div>
                      <span className="font-semibold text-gray-800 text-sm sm:text-base text-center">{action.title}</span>
                      <span className="text-xs text-gray-500 hidden sm:block text-center mt-1">{action.description}</span>
                    </motion.button>
                  </TiltCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </AnimatedCard>
        </SlideUp>

        {/* Main Content Grid - Responsive */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Upcoming Appointments - Takes 2 columns on large screens */}
          <SlideUp delay={0.4} className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-semibold text-gray-800">Próximas Citas</h2>
              <motion.button 
                onClick={() => router.push('/citas')}
                className="text-blue-500 text-sm font-medium hover:text-blue-600"
                whileHover={{ x: 3 }}
              >
                Ver todas →
              </motion.button>
            </div>

            {upcomingAppointments.length > 0 ? (
              <StaggerContainer className="space-y-3">
                {upcomingAppointments.map((apt, index) => (
                  <StaggerItem key={apt.id}>
                    <motion.div 
                      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 cursor-pointer"
                      whileHover={{ scale: 1.02, boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="flex items-start gap-3">
                        <motion.div 
                          className="p-2.5 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl"
                          whileHover={{ rotate: 10 }}
                        >
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{apt.doctor}</h3>
                          <p className="text-xs sm:text-sm text-gray-500">{apt.specialty}</p>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <div className="flex items-center gap-1 text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span className="text-sm">{apt.date}</span>
                            </div>
                            <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                              apt.type === 'Virtual' 
                                ? 'bg-purple-100 text-purple-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {apt.type}
                            </span>
                          </div>
                        </div>
                        <motion.div whileHover={{ x: 3 }}>
                          <ChevronRight className="w-5 h-5 text-gray-400" />
                        </motion.div>
                      </div>
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <AnimatedCard className="p-8 text-center" hover={false}>
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                </motion.div>
                <p className="text-gray-500">No tienes citas programadas</p>
                <motion.button 
                  onClick={() => router.push('/citas/nueva')}
                  className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-xl font-medium"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Agendar una cita
                </motion.button>
              </AnimatedCard>
            )}
          </SlideUp>

          {/* Health Tips - Sidebar on large screens */}
          <SlideUp delay={0.5} className="lg:col-span-1">
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Consejos de Salud</h2>
            <StaggerContainer className="space-y-3">
              {healthTips.map((tip, index) => (
                <StaggerItem key={index}>
                  <motion.div 
                    className={`bg-gradient-to-r ${tip.color} rounded-2xl p-4 shadow-lg`}
                    whileHover={{ scale: 1.03, y: -2 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div className="flex items-start gap-3">
                      <motion.div 
                        className="p-2 bg-white/20 backdrop-blur-sm rounded-xl"
                        whileHover={{ rotate: 15 }}
                      >
                        <tip.icon className="w-5 h-5 text-white" />
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white text-sm sm:text-base">{tip.title}</h3>
                        <p className="text-white/80 text-xs sm:text-sm mt-1">{tip.description}</p>
                      </div>
                    </div>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </SlideUp>
        </div>

        {/* Quick Stats - Desktop only */}
        <SlideUp delay={0.6} className="hidden lg:block mt-8 mb-8">
          <StaggerContainer className="grid grid-cols-4 gap-4">
            {[
              { label: 'Citas este mes', value: '3', icon: Calendar, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-50' },
              { label: 'Consultas virtuales', value: '2', icon: Video, color: 'from-green-500 to-emerald-500', bg: 'bg-green-50' },
              { label: 'Triages realizados', value: '5', icon: Brain, color: 'from-purple-500 to-pink-500', bg: 'bg-purple-50' },
              { label: 'Días sin cita', value: '12', icon: Stethoscope, color: 'from-orange-500 to-amber-500', bg: 'bg-orange-50' },
            ].map((stat, index) => (
              <StaggerItem key={index}>
                <motion.div 
                  className={`${stat.bg} rounded-2xl p-5 border border-gray-100`}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <div className="flex items-center gap-4">
                    <motion.div 
                      className={`p-3 bg-gradient-to-br ${stat.color} rounded-xl shadow-lg`}
                      whileHover={{ rotate: 10 }}
                    >
                      <stat.icon className="w-6 h-6 text-white" />
                    </motion.div>
                    <div>
                      <motion.p 
                        className="text-3xl font-bold text-gray-800"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.8 + index * 0.1 }}
                      >
                        {stat.value}
                      </motion.p>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </SlideUp>

        {/* Mobile bottom spacing */}
        <div className="h-6 sm:h-8 lg:hidden" />
      </div>
    </div>
  );
}
