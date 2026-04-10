'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  id: string;
  name: string;
  license: string;
  specialty?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Rutas públicas que no requieren autenticación
const PUBLIC_ROUTES = ['/login'];

// Roles permitidos para doctores/profesionales de salud
const ALLOWED_ROLES = [
  'SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'NURSE', 'PHARMACIST', 
  'RECEPTIONIST', 'LAB_TECHNICIAN', 'RADIOLOGIST',
  'MEDICO_CAP', 'ESPECIALISTA_IPS', 'DIRECTOR_CAP', 'DIRECTOR_IPS'
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Verificar autenticación al cargar
    const storedToken = localStorage.getItem('doctor_token');
    const storedUser = localStorage.getItem('doctor_user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        
        // Verificar que sea un profesional de salud
        if (ALLOWED_ROLES.includes(parsedUser.role)) {
          setToken(storedToken);
          setUser(parsedUser);
        } else {
          // No es profesional, limpiar y redirigir
          console.warn('Usuario no es profesional de salud, redirigiendo...');
          localStorage.removeItem('doctor_token');
          localStorage.removeItem('doctor_user');
          if (!PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
            router.push('/login');
          }
        }
      } catch (e) {
        console.error('Error parsing user:', e);
        localStorage.removeItem('doctor_token');
        localStorage.removeItem('doctor_user');
      }
    } else {
      // No hay sesión, redirigir si está en ruta protegida
      if (!PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
        router.push('/login');
      }
    }

    setIsLoading(false);
  }, [pathname, router]);

  // Proteger rutas cuando cambia el pathname
  useEffect(() => {
    if (!isLoading && !token && !PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
      router.push('/login');
    }
  }, [pathname, token, isLoading, router]);

  const login = (newToken: string, newUser: User) => {
    // Verificar que sea profesional de salud
    if (!ALLOWED_ROLES.includes(newUser.role)) {
      console.error('Solo profesionales de salud pueden acceder a esta app');
      return;
    }
    
    localStorage.setItem('doctor_token', newToken);
    localStorage.setItem('doctor_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('doctor_token');
    localStorage.removeItem('doctor_user');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
