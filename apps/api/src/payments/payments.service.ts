import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { AuditAction } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService, private auditService: AuditService) {}

  async createPayment(dto: { patronId: string; libraryId: string; fineId?: string; amount: number; method: string; transactionReference?: string }, actorUserId: string) {
    const payment = await this.prisma.payment.create({
      data: {
        patronId: dto.patronId,
        libraryId: dto.libraryId,
        fineId: dto.fineId,
        amount: dto.amount,
        method: dto.method as 'CASH' | 'CARD' | 'ONLINE' | 'BANK_TRANSFER' | 'WAIVER' | 'OTHER',
        status: 'COMPLETED',
        processedAt: new Date(),
        transactionReference: dto.transactionReference
      }
    });

    if (dto.fineId) {
      const fine = await this.prisma.fine.findUnique({ where: { id: dto.fineId } });
      if (fine) {
        const newPaidAmount = Number(fine.paidAmount) + dto.amount;
        await this.prisma.fine.update({
          where: { id: dto.fineId },
          data: {
            paidAmount: newPaidAmount,
            status: newPaidAmount >= Number(fine.amount) ? 'PAID' : 'OPEN'
          }
        });
      }
    }

    await this.auditService.log({
      actorUserId,
      action: AuditAction.RECORD_PAYMENT,
      entityType: 'Payment',
      entityId: payment.id,
      description: `Payment of ${dto.amount} recorded for patron ${dto.patronId}`
    });

    return payment;
  }

  async list(params: { page?: number; pageSize?: number; patronId?: string; status?: string }) {
    const { page = 1, pageSize = 20, patronId, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (patronId) where.patronId = patronId;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.payment.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }
}
