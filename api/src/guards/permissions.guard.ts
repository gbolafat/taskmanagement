import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { User } from '../entities/user.entity';
import { PERMISSIONS_KEY, PermissionRequirement } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionRequirement[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true; // No permissions required, allow access
    }

    const { user }: { user: User } = context.switchToHttp().getRequest();

    if (!user || !user.roles || user.roles.length === 0) {
      return false; // No user or no roles assigned
    }

    // Check if user has all required permissions through their roles
    return this.hasAllPermissions(user, requiredPermissions);
  }

  private hasAllPermissions(user: User, requiredPermissions: PermissionRequirement[]): boolean {
    // Collect all permissions the user has through their roles
    const userPermissions = new Set<string>();

    for (const role of user.roles) {
      if (role.permissions) {
        for (const permission of role.permissions) {
          // Create permission string: "resource:action"
          const permissionString = `${permission.resource}:${permission.action}`;
          userPermissions.add(permissionString);
        }
      }
    }

    // Check if user has all required permissions
    for (const required of requiredPermissions) {
      const permissionString = `${required.resource}:${required.action}`;
      if (!userPermissions.has(permissionString)) {
        return false;
      }
    }

    return true;
  }
}
