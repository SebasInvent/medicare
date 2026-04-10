'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  docNumber?: string;
  email?: string;
  role: string;
  patientId?: string;
  giatCertified?: boolean;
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
const PUBLIC_ROUTES = ['/login', '/registro', '/giat'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Verificar autenticación al cargar
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        
        // Aceptar cualquier usuario que haya iniciado sesión por el flujo de paciente
        // El backend ya asigna role='PATIENT' en el contexto paciente (perfil dual)
        setToken(storedToken);
        setUser(parsedUser);
      } catch (e) {
        console.error('Error parsing user:', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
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
    // El backend asigna role='PATIENT' en el contexto paciente (perfil dual)
    // Cualquier persona con Patient record puede acceder
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    router.push('/inicio');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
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
