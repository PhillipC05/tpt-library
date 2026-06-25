import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { REQUIRE_PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const clazz = context.getClass();

    const requiredPermissions: string[] | undefined =
      Reflect.getMetadata(REQUIRE_PERMISSIONS_KEY, handler) ??
      Reflect.getMetadata(REQUIRE_PERMISSIONS_KEY, clazz);

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.permissions) {
      return false;
    }

    if (user.permissions.includes('*')) {
      return true;
    }

    return requiredPermissions.every((permission: string) =>
      user.permissions.includes(permission)
    );
  }
}
