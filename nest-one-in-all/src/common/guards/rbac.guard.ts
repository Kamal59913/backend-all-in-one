import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { ROLES } from '../constants/roles.constant';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true; // No roles required, allow access
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    const userRole = user.role?.name;

    console.log(
      `[RBAC] Checking Access - Required Roles: [${requiredRoles.join(', ')}], User Role: "${userRole}"`,
    );

    if (!userRole) {
      console.warn('[RBAC] Access Denied - User role not found');
      throw new ForbiddenException('User role not found');
    }

    // Support for x-treat-as-agent header (matching Express implementation)
    const treatAsAgent = request.headers['x-treat-as-agent'];
    if (treatAsAgent === 'true' && requiredRoles.includes(ROLES.USER)) {
      console.log('[RBAC] Access Granted via x-treat-as-agent override');
      return true;
    }

    if (!requiredRoles.includes(userRole)) {
      console.warn(
        `[RBAC] Access Denied - User role "${userRole}" not in allowed list`,
      );
      throw new ForbiddenException(
        'Insufficient permissions to access this resource',
      );
    }

    console.log('[RBAC] Access Granted');
    return true;
  }
}
