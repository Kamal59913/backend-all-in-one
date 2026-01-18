import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class AbacGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) {
      return true; // No permissions required, allow access
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    const role = user.role;
    if (!role) {
      throw new ForbiddenException('User has no role assigned');
    }

    const userPermissions: string[] =
      role.permissions?.map((p: any) => p.name) || [];

    console.log(
      `[ABAC] Checking Permissions - Required: [${requiredPermissions.join(', ')}], User has: [${userPermissions.join(', ')}]`,
    );

    const hasAllPermissions = requiredPermissions.every((perm) =>
      userPermissions.includes(perm),
    );

    if (!hasAllPermissions) {
      console.warn(
        '[ABAC] Access Denied - Missing required granular permissions',
      );
      throw new ForbiddenException(
        'Insufficient granular permissions to access this resource',
      );
    }

    console.log('[ABAC] Access Granted');
    return true;
  }
}
