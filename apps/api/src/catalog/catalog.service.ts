import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueueService } from '../queue/queue.service.js';

@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);
  constructor(
    private prisma: PrismaService,
    private queueService: QueueService,
  ) {}

  async list(params: {
    page?: number;
    pageSize?: number;
    libraryId?: string;
    status?: string;
    recordType?: string;
    search?: string;
  }) {
    const { page = 1, pageSize = 20, libraryId, status, recordType, search } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;
    if (status) where.status = status;
    if (recordType) where.recordType = recordType;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search } },
        { authors: { has: search } }
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.catalogRecord.findMany({
        where,
        skip,
        take: pageSize,
        include: { copies: true },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.catalogRecord.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const record = await this.prisma.catalogRecord.findUnique({
      where: { id },
      include: { copies: true, digitalAssets: true }
    });
    if (!record) throw new NotFoundException('Catalog record not found');
    return record;
  }

  async create(dto: Record<string, unknown>) {
    const record = await this.prisma.catalogRecord.create({ data: dto as never });
    this.enqueueSearchIndex('index', record);
    return record;
  }

  async update(id: string, dto: Record<string, unknown>) {
    await this.findById(id);
    const record = await this.prisma.catalogRecord.update({ where: { id }, data: dto as never });
    this.enqueueSearchIndex('index', record);
    return record;
  }

  async delete(id: string) {
    const record = await this.findById(id);
    await this.prisma.catalogRecord.delete({ where: { id } });
    this.enqueueSearchIndex('delete', record);
    return record;
  }

  private enqueueSearchIndex(action: 'index' | 'delete', record: Record<string, unknown>) {
    this.queueService.enqueueSearchIndex({
      action,
      record: {
        id: record.id as string,
        title: record.title as string,
        author: (record.authors as string[])?.join(', ') ?? '',
        isbn: record.isbn as string | undefined,
        format: record.recordType as string ?? 'Book',
        subjects: record.subjects as string[] | undefined,
      },
    }).catch((err) => this.logger.error(`Failed to enqueue search-index ${action}`, err.message));
  }
}
