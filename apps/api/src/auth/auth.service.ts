import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { AuditService } from '../audit/audit.service.js';
import { AuditAction, RoleName } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';
import { randomUUID } from 'node:crypto';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    displayName: string;
    roles: string[];
    permissions: string[];
  };
}

// Password reset tokens are stored in-process and are lost on restart.
// For multi-instance or resilient deployments, migrate this to Redis using ioredis
// with a TTL matching the 1-hour expiry, or persist to a database token table.
const passwordResetTokens = new Map<string, { userId: string; expiresAt: Date }>();

setInterval(() => {
  const now = Date.now();
  for (const [token, entry] of passwordResetTokens) {
    if (entry.expiresAt.getTime() < now) {
      passwordResetTokens.delete(token);
    }
  }
}, 60_000);

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private auditService: AuditService
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.passwordHash) {
      return null;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return null;
    }

    if (user.status === 'INVITED' && !user.passwordChangedAt) {
      return null;
    }

    if (user.status === 'SUSPENDED' || user.status === 'DELETED') {
      return null;
    }

    return user;
  }

  async login(user: Awaited<ReturnType<typeof this.validateUser>>, request?: { ip?: string; socket?: { remoteAddress?: string }; headers?: Record<string, string | string[] | undefined> }) {
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const permissions = await this.usersService.getUserPermissions(user.id);
    const roleNames = user.roles.map((ur) => ur.role.name);

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: roleNames,
      permissions
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = await new SignJWT({ sub: user.id, type: 'refresh' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-change-in-production'));

    await this.usersService.updateLastLogin(user.id);

    await this.auditService.log({
      actorUserId: user.id,
      action: AuditAction.LOGIN,
      entityType: 'User',
      entityId: user.id,
      description: `User ${user.email} logged in`,
      metadata: { ip: request?.ip }
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 900,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        roles: roleNames,
        permissions
      }
    };
  }

  async register(dto: { email: string; displayName: string; password: string }, libraryId: string) {
    const user = await this.usersService.createPatron(dto, libraryId);
    if (!user) {
      throw new UnauthorizedException('Registration failed');
    }

    return this.login(user);
  }

  async refreshTokens(refreshToken: string) {
    try {
      const { payload } = await import('jose').then((j) =>
        j.jwtVerify(refreshToken, new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-change-in-production'))
      );

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }

      const user = await this.usersService.findById(payload.sub as string);
      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException('User not found or inactive');
      }

      return this.login(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async inviteStaff(dto: { email: string; displayName: string; role: string; libraryId?: string }, grantedByUserId: string) {
    const user = await this.usersService.createStaff(
      dto.email,
      dto.displayName,
      dto.role as RoleName,
      grantedByUserId,
      dto.libraryId || '00000000-0000-0000-0000-000000000001'
    );

    await this.auditService.log({
      actorUserId: grantedByUserId,
      action: AuditAction.CREATE,
      entityType: 'User',
      entityId: user?.id,
      description: `Staff invitation created for ${dto.email} with role ${dto.role}`
    });

    return { user, message: 'Invitation created. User must set their password via the invitation link.' };
  }

  generatePasswordResetToken(userId: string): string {
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    passwordResetTokens.set(token, { userId, expiresAt });
    return token;
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const entry = passwordResetTokens.get(token);
    if (!entry) return false;

    if (entry.expiresAt < new Date()) {
      passwordResetTokens.delete(token);
      return false;
    }

    await this.usersService.setPassword(entry.userId, newPassword);
    passwordResetTokens.delete(token);
    return true;
  }
}
