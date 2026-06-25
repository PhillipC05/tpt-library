import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, RoleName, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from '../auth/dto/register.dto.js';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        roles: {
          include: { role: true },
          where: { revokedAt: null }
        }
      }
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        roles: {
          include: { role: true },
          where: { revokedAt: null }
        }
      }
    });
  }

  async createPatron(dto: RegisterDto, libraryId: string) {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        displayName: dto.displayName,
        passwordHash,
        passwordChangedAt: new Date(),
        status: UserStatus.ACTIVE
      }
    });

    const patronRole = await this.prisma.role.findUniqueOrThrow({
      where: { name: RoleName.PATRON }
    });

    await this.prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: patronRole.id
      }
    });

    const patronNumber = `P${Date.now().toString(36).toUpperCase().padStart(6, '0')}`;

    await this.prisma.patronProfile.create({
      data: {
        userId: user.id,
        libraryId,
        patronNumber,
        status: 'ACTIVE'
      }
    });

    return this.findById(user.id);
  }

  async createStaff(email: string, displayName: string, role: RoleName, grantedBy: string, _libraryId: string) {
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        displayName,
        status: UserStatus.INVITED
      }
    });

    const staffRole = await this.prisma.role.findUniqueOrThrow({
      where: { name: role }
    });

    await this.prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: staffRole.id,
        grantedBy
      }
    });

    return this.findById(user.id);
  }

  async setPassword(userId: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 12);
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        passwordChangedAt: new Date(),
        status: UserStatus.ACTIVE
      }
    });
  }

  async activateUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.ACTIVE }
    });
  }

  async suspendUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.SUSPENDED }
    });
  }

  async updateLastLogin(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() }
    });
  }

  async listUsers(params: { page?: number; pageSize?: number; status?: UserStatus }) {
    const { page = 1, pageSize = 20, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Prisma.UserWhereInput = status ? { status } : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          roles: {
            include: { role: true },
            where: { revokedAt: null }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      data: users,
      meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
    };
  }

  async getUserPermissions(userId: string): Promise<string[]> {
    const user = await this.findById(userId);
    if (!user) return [];

    const permissions = new Set<string>();
    for (const ur of user.roles) {
      if (ur.role.name === RoleName.ADMINISTRATOR) {
        return ['*'];
      }
      for (const perm of ur.role.permissions) {
        permissions.add(perm);
      }
    }
    return Array.from(permissions);
  }
}
