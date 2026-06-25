import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class BarcodesService {
  constructor(private prisma: PrismaService) {}

  async lookupByValue(value: string) {
    const barcode = await this.prisma.barcode.findUnique({
      where: { value },
      include: {
        itemCopy: { include: { catalogRecord: true } },
        patron: true
      }
    });
    if (!barcode) throw new NotFoundException('Barcode not found');
    return barcode;
  }

  async list(params: { page?: number; pageSize?: number; barcodeType?: string; status?: string }) {
    const { page = 1, pageSize = 20, barcodeType, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (barcodeType) where.barcodeType = barcodeType;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.barcode.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.barcode.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.barcode.create({ data: dto as never });
  }

  async update(id: string, dto: Record<string, unknown>) {
    return this.prisma.barcode.update({ where: { id }, data: dto as never });
  }
}
