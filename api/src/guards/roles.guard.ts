import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { User } from '../entities/user.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // No roles required, allow access
    }

    const { user }: { user: User } = context.switchToHttp().getRequest();

    if (!user || !user.roles || user.roles.length === 0) {
      return false; // No user or no roles assigned
    }

    // Check if user has any of the required roles
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const hasRequiredRole = requiredRoles.some(requiredRole =>
      userRoleNames.includes(requiredRole.toLowerCase())
    );

    return hasRequiredRole;
  }
}
