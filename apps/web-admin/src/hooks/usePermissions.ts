"use client";

import { useAuth } from '@/context/AuthContext';

// Roles con acceso total al sistema (pueden acceder a TODO)
const SUPER_ROLES = ['SUPER_ADMIN', 'ADMIN'];

// Definir permisos por módulo
const PERMISSIONS = {
  // Gestión de Usuarios - Solo ADMIN/SUPER_ADMIN
  users: {
    view: ['SUPER_ADMIN', 'ADMIN'],
    create: ['SUPER_ADMIN', 'ADMIN'],
    edit: ['SUPER_ADMIN', 'ADMIN'],
    delete: ['SUPER_ADMIN', 'ADMIN'],
  },
  
  // Pacientes - Todos excepto PATIENT
  patients: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'],
    create: ['SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST'],
    edit: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'],
    delete: ['SUPER_ADMIN', 'ADMIN'],
  },
  
  // Citas - Todos excepto PATIENT
  appointments: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'],
    create: ['SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST'],
    edit: ['SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST'],
    delete: ['SUPER_ADMIN', 'ADMIN', 'RECEPTIONIST'],
  },
  
  // Prescripciones - Médicos y Farmacéuticos
  prescriptions: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'PHARMACIST', 'NURSE'],
    create: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
    edit: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
    delete: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
    dispense: ['SUPER_ADMIN', 'ADMIN', 'PHARMACIST'],
  },
  
  // Inventario - Farmacéuticos y Admin
  inventory: {
    view: ['SUPER_ADMIN', 'ADMIN', 'PHARMACIST', 'DOCTOR'],
    create: ['SUPER_ADMIN', 'ADMIN', 'PHARMACIST'],
    edit: ['SUPER_ADMIN', 'ADMIN', 'PHARMACIST'],
    delete: ['SUPER_ADMIN', 'ADMIN'],
  },
  
  // Autorizaciones - Médicos y Admin
  authorizations: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'PHARMACIST'],
    create: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
    approve: ['SUPER_ADMIN', 'ADMIN'],
    deny: ['SUPER_ADMIN', 'ADMIN'],
  },
  
  // Laboratorio - Técnicos de Lab, Médicos y Admin
  laboratory: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'LAB_TECHNICIAN', 'NURSE'],
    create: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
    uploadResults: ['SUPER_ADMIN', 'ADMIN', 'LAB_TECHNICIAN'],
  },
  
  // Imágenes Diagnósticas - Radiólogos, Médicos y Admin
  imaging: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'RADIOLOGIST', 'NURSE'],
    create: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
    uploadResults: ['SUPER_ADMIN', 'ADMIN', 'RADIOLOGIST'],
  },
  
  // Analytics - Solo Admin y Médicos
  analytics: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
  },
  
  // Triage IA - Médicos y Admin
  triage: {
    view: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'NURSE'],
    manage: ['SUPER_ADMIN', 'ADMIN', 'DOCTOR'],
  },
};

export function usePermissions() {
  const { user } = useAuth();

  const hasPermission = (module: keyof typeof PERMISSIONS, action: string): boolean => {
    if (!user || !user.role) return false;
    
    // SUPER_ADMIN y ADMIN tienen acceso a TODO
    if (SUPER_ROLES.includes(user.role)) {
      return true;
    }
    
    const modulePermissions = PERMISSIONS[module];
    if (!modulePermissions) return false;
    
    const actionPermissions = modulePermissions[action as keyof typeof modulePermissions];
    if (!actionPermissions) return false;
    
    return actionPermissions.includes(user.role);
  };

  const canView = (module: keyof typeof PERMISSIONS): boolean => {
    return hasPermission(module, 'view');
  };

  const canCreate = (module: keyof typeof PERMISSIONS): boolean => {
    return hasPermission(module, 'create');
  };

  const canEdit = (module: keyof typeof PERMISSIONS): boolean => {
    return hasPermission(module, 'edit');
  };

  const canDelete = (module: keyof typeof PERMISSIONS): boolean => {
    return hasPermission(module, 'delete');
  };

  const isSuperAdmin = (): boolean => {
    return user?.role === 'SUPER_ADMIN';
  };

  const isAdmin = (): boolean => {
    return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  };

  const isDoctor = (): boolean => {
    return user?.role === 'DOCTOR';
  };

  const isPatient = (): boolean => {
    return user?.role === 'PATIENT' || user?.role === 'PACIENTE';
  };

  return {
    hasPermission,
    canView,
    canCreate,
    canEdit,
    canDelete,
    isSuperAdmin,
    isAdmin,
    isDoctor,
    isPatient,
    userRole: user?.role,
  };
}
