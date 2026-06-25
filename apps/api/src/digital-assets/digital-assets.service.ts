import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DigitalAssetsService {
  constructor(private prisma: PrismaService) {}

  async list(params: { page?: number; pageSize?: number; catalogRecordId?: string; assetType?: string; status?: string }) {
    const { page = 1, pageSize = 20, catalogRecordId, assetType, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (catalogRecordId) where.catalogRecordId = catalogRecordId;
    if (assetType) where.assetType = assetType;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.digitalAsset.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.digitalAsset.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const asset = await this.prisma.digitalAsset.findUnique({ where: { id } });
    if (!asset) throw new NotFoundException('Digital asset not found');
    return asset;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.digitalAsset.create({ data: dto as never });
  }

  async update(id: string, dto: Record<string, unknown>) {
    await this.findById(id);
    return this.prisma.digitalAsset.update({ where: { id }, data: dto as never });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.digitalAsset.delete({ where: { id } });
  }
}
