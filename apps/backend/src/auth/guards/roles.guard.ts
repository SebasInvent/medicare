import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Roles con acceso total al sistema
const SUPER_ROLES = [
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
];

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // No roles required, allow access
    }

    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      return false;
    }

    // SUPER_ADMIN y ADMIN tienen acceso a TODO el sistema
    if (SUPER_ROLES.includes(user.role)) {
      return true;
    }

    // Otros roles solo tienen acceso si están en la lista requerida
    return requiredRoles.some((role) => user.role === role);
  }
}
