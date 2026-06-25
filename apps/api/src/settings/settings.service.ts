import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async list(params: { page?: number; pageSize?: number; libraryId?: string; category?: string; scope?: string }) {
    const { page = 1, pageSize = 50, libraryId, category, scope } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;
    if (category) where.category = category;
    if (scope) where.scope = scope;

    const [data, total] = await Promise.all([
      this.prisma.librarySetting.findMany({ where, skip, take: pageSize, orderBy: { category: 'asc' } }),
      this.prisma.librarySetting.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async listPublic(libraryId: string) {
    return this.prisma.librarySetting.findMany({
      where: { libraryId, isPublic: true },
      orderBy: { category: 'asc' }
    });
  }

  async findById(id: string) {
    const setting = await this.prisma.librarySetting.findUnique({ where: { id } });
    if (!setting) throw new NotFoundException('Setting not found');
    return setting;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.librarySetting.create({ data: dto as never });
  }

  async update(id: string, dto: Record<string, unknown>) {
    await this.findById(id);
    return this.prisma.librarySetting.update({ where: { id }, data: dto as never });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.librarySetting.delete({ where: { id } });
  }
}
