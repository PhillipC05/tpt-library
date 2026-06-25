import { SetMetadata } from '@nestjs/common';
import { RoleName } from '@tpt/database';

export const REQUIRE_ROLES_KEY = 'require_roles';
export const RequireRoles = (...roles: RoleName[]) =>
  SetMetadata(REQUIRE_ROLES_KEY, roles);
