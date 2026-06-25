import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { QueueService } from '../queue/queue.service.js';
import { AuditAction } from '@prisma/client';

@Injectable()
export class HoldsService {
  private readonly logger = new Logger(HoldsService.name);
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
    private queueService: QueueService,
  ) {}

  async placeHold(dto: { catalogRecordId: string; patronId: string; libraryId: string; branchId?: string }, actorUserId: string) {
    const hold = await this.prisma.hold.create({
      data: {
        catalogRecordId: dto.catalogRecordId,
        patronId: dto.patronId,
        libraryId: dto.libraryId,
        branchId: dto.branchId,
        status: 'PENDING',
        placedAt: new Date()
      }
    });

    await this.auditService.log({
      actorUserId,
      action: AuditAction.PLACE_HOLD,
      entityType: 'Hold',
      entityId: hold.id,
      description: `Hold placed on catalog record ${dto.catalogRecordId} by patron ${dto.patronId}`
    });

    return hold;
  }

  async cancelHold(id: string, actorUserId: string) {
    const hold = await this.prisma.hold.findUnique({ where: { id } });
    if (!hold) throw new NotFoundException('Hold not found');
    if (hold.status === 'FULFILLED') throw new BadRequestException('Cannot cancel a fulfilled hold');

    const updated = await this.prisma.hold.update({
      where: { id },
      data: { status: 'CANCELLED', cancelledAt: new Date() }
    });

    await this.auditService.log({
      actorUserId,
      action: AuditAction.CANCEL_HOLD,
      entityType: 'Hold',
      entityId: id,
      description: `Hold ${id} cancelled`
    });

    return updated;
  }

  async fulfillHold(id: string) {
    const hold = await this.prisma.hold.findUnique({
      where: { id },
      include: { patron: true, catalogRecord: { select: { id: true, title: true } } },
    });
    if (!hold) throw new NotFoundException('Hold not found');
    if (hold.status !== 'PENDING' && hold.status !== 'READY') {
      throw new BadRequestException(`Hold is ${hold.status}, cannot fulfill`);
    }

    const updated = await this.prisma.hold.update({
      where: { id },
      data: { status: 'FULFILLED', fulfilledAt: new Date() }
    });

    const patronEmail = (hold.patron as { email?: string } | null)?.email;
    const patronName = (hold.patron as { name?: string } | null)?.name ?? 'Patron';
    const recordTitle = hold.catalogRecord?.title ?? 'Your held item';

    if (patronEmail) {
      this.queueService.enqueueNotification({
        to: { email: patronEmail, name: patronName },
        subject: 'Your hold is ready for pickup',
        html: `<p>Hi ${patronName},</p><p>Your hold on <strong>${recordTitle}</strong> is ready for pickup at your selected branch.</p><p>Please pick it up within 7 days.</p><p>— TPT Library</p>`,
      }).catch((err) => this.logger.error('Failed to enqueue hold notification', err.message));
    }

    return updated;
  }

  async list(params: { page?: number; pageSize?: number; patronId?: string; status?: string; libraryId?: string }) {
    const { page = 1, pageSize = 20, patronId, status, libraryId } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (patronId) where.patronId = patronId;
    if (status) where.status = status;
    if (libraryId) where.libraryId = libraryId;

    const [data, total] = await Promise.all([
      this.prisma.hold.findMany({
        where,
        skip,
        take: pageSize,
        include: { catalogRecord: { select: { id: true, title: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.hold.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const hold = await this.prisma.hold.findUnique({
      where: { id },
      include: { catalogRecord: true }
    });
    if (!hold) throw new NotFoundException('Hold not found');
    return hold;
  }
}
