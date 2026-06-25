import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { REQUIRE_ROLES_KEY } from '../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const clazz = context.getClass();

    const requiredRoles: RoleName[] | undefined =
      Reflect.getMetadata(REQUIRE_ROLES_KEY, handler) ??
      Reflect.getMetadata(REQUIRE_ROLES_KEY, clazz);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roles) {
      return false;
    }

    return requiredRoles.some((role: RoleName) => user.roles.includes(role));
  }
}
