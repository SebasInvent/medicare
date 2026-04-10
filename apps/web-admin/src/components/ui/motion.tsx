'use client';

import { motion, AnimatePresence, Variants, useMotionValue, useTransform, useSpring, useInView, useMotionTemplate, MotionValue } from 'motion/react';
import { ReactNode, useRef, MouseEvent, useEffect, useState, useCallback, CSSProperties } from 'react';
import { cn } from '@/lib/utils';

// ============================================
// ANIMATION VARIANTS (Enhanced)
// ============================================

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.3 } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.08 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -40, filter: 'blur(4px)' },
  visible: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 40, filter: 'blur(4px)' },
  visible: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

// ============================================
// BASIC ANIMATED COMPONENTS (Enhanced)
// ============================================

interface AnimatedProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function FadeIn({ children, className, delay = 0 }: AnimatedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(4px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(4px)' }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SlideUp({ children, className, delay = 0 }: AnimatedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScaleIn({ children, className, delay = 0 }: AnimatedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, filter: 'blur(6px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({ children, className }: AnimatedProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: AnimatedProps) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  );
}

// ============================================
// NUMBER TICKER (21st.dev / Magic UI style)
// ============================================

interface NumberTickerProps {
  value: number;
  delay?: number;
  className?: string;
  decimalPlaces?: number;
  direction?: 'up' | 'down';
}

export function NumberTicker({ value, delay = 0, className = '', decimalPlaces = 0, direction = 'up' }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(direction === 'down' ? value : 0);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        motionValue.set(direction === 'down' ? 0 : value);
      }, delay * 1000);
      return () => clearTimeout(timer);
    }
  }, [motionValue, isInView, delay, value, direction]);

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = Intl.NumberFormat('es-CO', {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        }).format(Number(latest.toFixed(decimalPlaces)));
      }
    });
    return () => unsubscribe();
  }, [springValue, decimalPlaces]);

  return (
    <span ref={ref} className={cn('inline-block tabular-nums tracking-tight', className)}>
      {value}
    </span>
  );
}

// ============================================
// SHIMMER BORDER (21st.dev style)
// ============================================

interface ShimmerBorderProps {
  children: ReactNode;
  className?: string;
  borderRadius?: number;
  borderWidth?: number;
  duration?: number;
  color?: string;
}

export function ShimmerBorder({
  children,
  className = '',
  borderRadius = 16,
  borderWidth = 1.5,
  duration = 4,
  color = 'rgba(99, 102, 241, 0.5)',
}: ShimmerBorderProps) {
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ borderRadius }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ borderRadius, padding: borderWidth }}
      >
        <div className="absolute inset-[-200%] animate-shimmer-spin"
          style={{
            background: `conic-gradient(from 0deg, transparent 0%, ${color} 10%, transparent 20%)`,
            animationDuration: `${duration}s`,
          }}
        />
      </div>
      <div className="relative" style={{ borderRadius: borderRadius - borderWidth }}>
        {children}
      </div>
    </div>
  );
}

// ============================================
// ANIMATED GRADIENT TEXT
// ============================================

interface AnimatedGradientTextProps {
  children: ReactNode;
  className?: string;
}

export function AnimatedGradientText({ children, className = '' }: AnimatedGradientTextProps) {
  return (
    <span className={cn(
      'inline-block bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]',
      className
    )}>
      {children}
    </span>
  );
}

// ============================================
// SPOTLIGHT CARD (Aceternity style)
// ============================================

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}

export function SpotlightCard({ children, className = '', spotlightColor = 'rgba(99, 102, 241, 0.15)' }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY]
  );

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={cn('group relative overflow-hidden rounded-2xl border border-white/10 bg-white/80 backdrop-blur-xl', className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`radial-gradient(450px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 80%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

// ============================================
// MAGNETIC BUTTON (Aceternity/21st.dev)
// ============================================

interface MagneticProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export function Magnetic({ children, className = '', intensity = 0.3 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 150, damping: 15, mass: 0.1 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * intensity);
    y.set((e.clientY - centerY) * intensity);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// INTERACTIVE COMPONENTS (Enhanced)
// ============================================

interface ButtonProps extends AnimatedProps {
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'glow';
}

export function AnimatedButton({ 
  children, 
  className = '', 
  onClick, 
  disabled,
  variant = 'primary' 
}: ButtonProps) {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-200',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
    danger: 'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg shadow-red-500/25',
    success: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25',
    glow: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50',
  };

  return (
    <Magnetic intensity={0.15}>
      <motion.button
        onClick={onClick}
        disabled={disabled}
        className={cn(
          'px-6 py-3 rounded-2xl font-semibold transition-all disabled:opacity-50',
          variants[variant],
          className
        )}
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      >
        {children}
      </motion.button>
    </Magnetic>
  );
}

// ============================================
// CARD COMPONENTS (Premium)
// ============================================

interface CardProps extends AnimatedProps {
  onClick?: () => void;
  hover?: boolean;
}

export function AnimatedCard({ children, className = '', onClick, hover = true }: CardProps) {
  return (
    <motion.div
      onClick={onClick}
      className={cn(
        'bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden',
        onClick ? 'cursor-pointer' : '',
        className
      )}
      initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      whileHover={hover ? { 
        y: -6, 
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.08), 0 0 30px -5px rgba(99, 102, 241, 0.1)',
      } : undefined}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function GlassCard({ children, className = '', onClick }: CardProps) {
  return (
    <motion.div
      onClick={onClick}
      className={cn(
        'backdrop-blur-2xl bg-white/50 dark:bg-white/5 rounded-2xl border border-white/20 shadow-xl',
        onClick ? 'cursor-pointer' : '',
        className
      )}
      initial={{ opacity: 0, scale: 0.95, filter: 'blur(6px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      whileHover={{ 
        scale: 1.02,
        boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.12), 0 0 40px -10px rgba(99, 102, 241, 0.15)',
      }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// GLOW CARD (21st.dev premium)
// ============================================

interface GlowCardProps extends CardProps {
  glowColor?: string;
}

export function GlowCard({ children, className = '', onClick, glowColor = 'rgba(99, 102, 241, 0.3)' }: GlowCardProps) {
  return (
    <motion.div
      onClick={onClick}
      className={cn(
        'relative bg-white/90 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden',
        onClick ? 'cursor-pointer' : '',
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        y: -6,
        boxShadow: `0 20px 40px -10px ${glowColor}, 0 0 60px -15px ${glowColor}`,
      }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${glowColor}, transparent 60%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

// ============================================
// BENTO GRID ITEM
// ============================================

interface BentoGridItemProps {
  children: ReactNode;
  className?: string;
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
  delay?: number;
}

export function BentoGridItem({ children, className = '', colSpan = 1, rowSpan = 1, delay = 0 }: BentoGridItemProps) {
  const colClasses = { 1: 'col-span-1', 2: 'col-span-1 md:col-span-2', 3: 'col-span-1 md:col-span-3' };
  const rowClasses = { 1: 'row-span-1', 2: 'row-span-1 md:row-span-2' };

  return (
    <motion.div
      className={cn(colClasses[colSpan], rowClasses[rowSpan], className)}
      initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// 3D TILT CARD (Enhanced)
// ============================================

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export function TiltCard({ children, className = '', intensity = 10 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-0.5, 0.5], [intensity, -intensity]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-intensity, intensity]);

  const springConfig = { stiffness: 300, damping: 30 };
  const springRotateX = useSpring(rotateX, springConfig);
  const springRotateY = useSpring(rotateY, springConfig);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) / rect.width);
    y.set((e.clientY - centerY) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        transformStyle: 'preserve-3d',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// FLOATING ELEMENT (Enhanced)
// ============================================

interface FloatingProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  distance?: number;
}

export function Floating({ children, className = '', duration = 3, distance = 8 }: FloatingProps) {
  return (
    <motion.div
      animate={{ y: [-distance, distance, -distance] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// ORBITING ELEMENT (Magic UI style)
// ============================================

interface OrbitingProps {
  children: ReactNode;
  className?: string;
  radius?: number;
  duration?: number;
  delay?: number;
  reverse?: boolean;
}

export function Orbiting({ children, className = '', radius = 80, duration = 10, delay = 0, reverse = false }: OrbitingProps) {
  return (
    <motion.div
      className={cn('absolute', className)}
      animate={{ rotate: reverse ? -360 : 360 }}
      transition={{ duration, repeat: Infinity, ease: 'linear', delay }}
      style={{ width: radius * 2, height: radius * 2 }}
    >
      <div style={{ transform: `translateX(${radius}px)` }}>
        <motion.div animate={{ rotate: reverse ? 360 : -360 }} transition={{ duration, repeat: Infinity, ease: 'linear', delay }}>
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
}

// ============================================
// REVEAL ON SCROLL (Enhanced with blur)
// ============================================

interface RevealProps {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
}

export function RevealOnScroll({ children, className = '', direction = 'up', delay = 0 }: RevealProps) {
  const directions = {
    up: { y: 40 },
    down: { y: -40 },
    left: { x: 40 },
    right: { x: -40 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(6px)', ...directions[direction] }}
      whileInView={{ opacity: 1, filter: 'blur(0px)', x: 0, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// LOADING STATES (Premium)
// ============================================

export function PulseLoader({ className = '', color = 'bg-blue-500' }: { className?: string; color?: string }) {
  return (
    <div className={cn('flex gap-2', className)}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className={cn('w-2.5 h-2.5 rounded-full', color)}
          animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

export function SpinnerLoader({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <motion.div
      className={cn('border-2 border-gray-200 border-t-blue-500 rounded-full', className)}
      style={{ width: size, height: size }}
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
    />
  );
}

export function SkeletonPulse({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={cn('bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-xl bg-[length:200%_100%]', className)}
      animate={{ backgroundPosition: ['100% 0', '-100% 0'] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
    />
  );
}

// ============================================
// MORPHING BLOB (Enhanced)
// ============================================

interface BlobProps {
  className?: string;
  colors?: string;
  size?: number;
}

export function MorphingBlob({ 
  className = '',
  colors = 'from-blue-400/30 to-cyan-400/30',
  size = 300
}: BlobProps) {
  return (
    <motion.div
      className={cn('absolute bg-gradient-to-r rounded-full blur-3xl pointer-events-none', colors, className)}
      style={{ width: size, height: size }}
      animate={{
        scale: [1, 1.2, 0.9, 1.1, 1],
        borderRadius: ['50%', '40%', '55%', '45%', '50%'],
        rotate: [0, 45, 90, 135, 0],
        x: [0, 20, -10, 15, 0],
        y: [0, -15, 10, -5, 0],
      }}
      transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

// ============================================
// PARTICLE FIELD (21st.dev style background)
// ============================================

export function ParticleField({ className = '', count = 30 }: { className?: string; count?: number }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-blue-400/20"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// ============================================
// ANIMATED COUNTER (Premium with formatting)
// ============================================

interface AnimatedCounterProps {
  from?: number;
  to: number;
  duration?: number;
  delay?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export function AnimatedCounter({ from = 0, to, duration = 2, delay = 0, className = '', prefix = '', suffix = '' }: AnimatedCounterProps) {
  const [count, setCount] = useState(from);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    
    const timeout = setTimeout(() => {
      let startTime: number;
      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
        const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
        setCount(Math.floor(from + (to - from) * eased));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay * 1000);

    return () => clearTimeout(timeout);
  }, [isInView, from, to, duration, delay]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}{count.toLocaleString('es-CO')}{suffix}
    </span>
  );
}

// ============================================
// PROGRESS BAR (Animated)
// ============================================

interface AnimatedProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  delay?: number;
}

export function AnimatedProgress({ value, max = 100, className = '', barClassName = '', delay = 0 }: AnimatedProgressProps) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className={cn('h-2 w-full bg-gray-100 rounded-full overflow-hidden', className)}>
      <motion.div
        className={cn('h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500', barClassName)}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 1.2, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

// ============================================
// BADGE PULSE (Notification indicator)
// ============================================

export function BadgePulse({ className = '', color = 'bg-red-500' }: { className?: string; color?: string }) {
  return (
    <span className={cn('relative flex h-3 w-3', className)}>
      <motion.span
        className={cn('absolute inline-flex h-full w-full rounded-full opacity-75', color)}
        animate={{ scale: [1, 1.8, 1], opacity: [0.7, 0, 0.7] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <span className={cn('relative inline-flex rounded-full h-3 w-3', color)} />
    </span>
  );
}

// ============================================
// PAGE TRANSITION (Enhanced)
// ============================================

export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// ANIMATED LIST ITEM (stagger-ready)
// ============================================

interface AnimatedListItemProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function AnimatedListItem({ children, className = '', index = 0 }: AnimatedListItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20, filter: 'blur(4px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: 20, filter: 'blur(4px)' }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// GRADIENT MESH BACKGROUND
// ============================================

export function GradientMesh({ className = '' }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      <MorphingBlob className="top-0 -left-20" colors="from-blue-400/20 to-cyan-400/20" size={500} />
      <MorphingBlob className="top-1/3 -right-20" colors="from-purple-400/15 to-pink-400/15" size={400} />
      <MorphingBlob className="bottom-0 left-1/3" colors="from-indigo-400/15 to-violet-400/15" size={450} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.08),transparent)]" />
    </div>
  );
}

// ============================================
// EXPORTS
// ============================================

export { motion, AnimatePresence };
export type { Variants };
