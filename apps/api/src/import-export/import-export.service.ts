import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ImportExportService {
  constructor(private prisma: PrismaService) {}

  async list(params: { page?: number; pageSize?: number; jobType?: string; status?: string; libraryId?: string }) {
    const { page = 1, pageSize = 20, jobType, status, libraryId } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (jobType) where.jobType = jobType;
    if (status) where.status = status;
    if (libraryId) where.libraryId = libraryId;

    const [data, total] = await Promise.all([
      this.prisma.importExportJob.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.importExportJob.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const job = await this.prisma.importExportJob.findUnique({ where: { id } });
    if (!job) throw new NotFoundException('Import/export job not found');
    return job;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.importExportJob.create({ data: dto as never });
  }

  async cancel(id: string) {
    await this.findById(id);
    return this.prisma.importExportJob.update({ where: { id }, data: { status: 'CANCELLED' } });
  }
}
