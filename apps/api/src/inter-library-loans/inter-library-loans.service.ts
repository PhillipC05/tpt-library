import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class InterLibraryLoansService {
  constructor(private prisma: PrismaService) {}

  async list(params: { page?: number; pageSize?: number; patronId?: string; status?: string; libraryId?: string }) {
    const { page = 1, pageSize = 20, patronId, status, libraryId } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (patronId) where.patronId = patronId;
    if (status) where.status = status;
    if (libraryId) where.libraryId = libraryId;

    const [data, total] = await Promise.all([
      this.prisma.interLibraryLoan.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.interLibraryLoan.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const ill = await this.prisma.interLibraryLoan.findUnique({ where: { id } });
    if (!ill) throw new NotFoundException('Inter-library loan not found');
    return ill;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.interLibraryLoan.create({ data: dto as never });
  }

  async updateStatus(id: string, status: string, updates?: Record<string, unknown>) {
    await this.findById(id);
    return this.prisma.interLibraryLoan.update({
      where: { id },
      data: { status, ...updates } as never
    });
  }
}
