import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ItemCopiesService {
  constructor(private prisma: PrismaService) {}

  async list(params: {
    page?: number;
    pageSize?: number;
    catalogRecordId?: string;
    branchId?: string;
    status?: string;
    libraryId?: string;
  }) {
    const { page = 1, pageSize = 20, catalogRecordId, branchId, status, libraryId } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (catalogRecordId) where.catalogRecordId = catalogRecordId;
    if (branchId) where.branchId = branchId;
    if (status) where.status = status;
    if (libraryId) where.libraryId = libraryId;

    const [data, total] = await Promise.all([
      this.prisma.itemCopy.findMany({
        where,
        skip,
        take: pageSize,
        include: { catalogRecord: { select: { id: true, title: true } }, barcode: true },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.itemCopy.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const copy = await this.prisma.itemCopy.findUnique({
      where: { id },
      include: { catalogRecord: true, barcode: true, branch: true, location: true, shelf: true }
    });
    if (!copy) throw new NotFoundException('Item copy not found');
    return copy;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.itemCopy.create({ data: dto as never });
  }

  async update(id: string, dto: Record<string, unknown>) {
    await this.findById(id);
    return this.prisma.itemCopy.update({ where: { id }, data: dto as never });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.itemCopy.delete({ where: { id } });
  }
}
