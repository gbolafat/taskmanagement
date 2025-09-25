import { Injectable, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { User } from '../entities/user.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class JwtRolesGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    // First check JWT authentication
    const canActivateJwt = super.canActivate(context);
    if (typeof canActivateJwt === 'boolean' && !canActivateJwt) {
      return false;
    }

    // Then check roles if required
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return canActivateJwt; // No roles required, just return JWT result
    }

    // Extract user from request (available after JWT validation)
    const request = context.switchToHttp().getRequest();
    const user: User = request.user;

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
