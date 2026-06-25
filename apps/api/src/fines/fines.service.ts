import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { AuditAction } from '@prisma/client';

@Injectable()
export class FinesService {
  constructor(private prisma: PrismaService, private auditService: AuditService) {}

  async createFine(dto: { patronId: string; libraryId: string; loanId?: string; amount: number; reason: string; dueAt?: string }, actorUserId: string) {
    const fine = await this.prisma.fine.create({
      data: {
        patronId: dto.patronId,
        libraryId: dto.libraryId,
        loanId: dto.loanId,
        amount: dto.amount,
        reason: dto.reason,
        status: 'OPEN',
        issuedAt: new Date(),
        dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined
      }
    });

    await this.auditService.log({
      actorUserId,
      action: AuditAction.CREATE_FINE,
      entityType: 'Fine',
      entityId: fine.id,
      description: `Fine created for patron ${dto.patronId}: ${dto.reason}`
    });

    return fine;
  }

  async waiveFine(id: string, actorUserId: string) {
    const fine = await this.prisma.fine.findUnique({ where: { id } });
    if (!fine) throw new NotFoundException('Fine not found');
    if (fine.status !== 'OPEN') throw new BadRequestException(`Fine is ${fine.status}, not OPEN`);

    const updated = await this.prisma.fine.update({
      where: { id },
      data: { status: 'WAIVED', settledAt: new Date() }
    });

    await this.auditService.log({
      actorUserId,
      action: AuditAction.WAIVE_FINE,
      entityType: 'Fine',
      entityId: id,
      description: `Fine ${id} waived`
    });

    return updated;
  }

  async list(params: { page?: number; pageSize?: number; patronId?: string; status?: string }) {
    const { page = 1, pageSize = 20, patronId, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (patronId) where.patronId = patronId;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.fine.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.fine.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const fine = await this.prisma.fine.findUnique({ where: { id }, include: { payments: true } });
    if (!fine) throw new NotFoundException('Fine not found');
    return fine;
  }
}
