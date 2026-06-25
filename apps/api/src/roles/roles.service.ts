import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RoleName } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async findByName(name: RoleName) {
    const role = await this.prisma.role.findUnique({
      where: { name }
    });
    if (!role) {
      throw new NotFoundException(`Role ${name} not found`);
    }
    return role;
  }

  async getRolePermissions(roleName: RoleName): Promise<string[]> {
    const role = await this.findByName(roleName);
    return role.permissions;
  }
}
