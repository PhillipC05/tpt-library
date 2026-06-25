import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { AuditAction } from '@prisma/client';

@Injectable()
export class CirculationService {
  constructor(private prisma: PrismaService, private auditService: AuditService) {}

  async checkout(dto: { libraryId: string; itemCopyId: string; patronId: string; branchId?: string; loanPeriodDays?: number }, actorUserId: string) {
    const itemCopy = await this.prisma.itemCopy.findUnique({ where: { id: dto.itemCopyId } });
    if (!itemCopy) throw new NotFoundException('Item copy not found');
    if (itemCopy.status !== 'AVAILABLE') throw new BadRequestException(`Item copy is ${itemCopy.status}, not AVAILABLE`);

    const loanPeriodDays = dto.loanPeriodDays ?? 21;
    const dueDate = new Date(Date.now() + loanPeriodDays * 86_400_000);

    const [loan] = await this.prisma.$transaction([
      this.prisma.loan.create({
        data: {
          libraryId: dto.libraryId,
          itemCopyId: dto.itemCopyId,
          patronId: dto.patronId,
          branchId: dto.branchId,
          status: 'ACTIVE',
          loanDate: new Date(),
          dueDate
        }
      }),
      this.prisma.itemCopy.update({
        where: { id: dto.itemCopyId },
        data: { status: 'CHECKED_OUT' }
      })
    ]);

    await this.auditService.log({
      actorUserId,
      action: AuditAction.CHECKOUT,
      entityType: 'Loan',
      entityId: loan.id,
      description: `Item ${dto.itemCopyId} checked out to patron ${dto.patronId}`
    });

    return loan;
  }

  async returnItem(dto: { loanId: string }, actorUserId: string) {
    const loan = await this.prisma.loan.findUnique({ where: { id: dto.loanId } });
    if (!loan) throw new NotFoundException('Loan not found');
    if (loan.status !== 'ACTIVE') throw new BadRequestException(`Loan is ${loan.status}, not ACTIVE`);

    const now = new Date();
    const [updatedLoan] = await this.prisma.$transaction([
      this.prisma.loan.update({
        where: { id: dto.loanId },
        data: { status: 'RETURNED', returnDate: now }
      }),
      this.prisma.itemCopy.update({
        where: { id: loan.itemCopyId },
        data: { status: 'AVAILABLE' }
      })
    ]);

    await this.auditService.log({
      actorUserId,
      action: AuditAction.RETURN,
      entityType: 'Loan',
      entityId: loan.id,
      description: `Item returned from loan ${loan.id}`
    });

    return updatedLoan;
  }

  async renew(dto: { loanId: string }, actorUserId: string) {
    const loan = await this.prisma.loan.findUnique({ where: { id: dto.loanId } });
    if (!loan) throw new NotFoundException('Loan not found');
    if (loan.status !== 'ACTIVE') throw new BadRequestException(`Loan is ${loan.status}, not ACTIVE`);
    if (loan.renewedCount >= loan.maxRenewals) throw new BadRequestException('Maximum renewals reached');

    const newDueDate = new Date(loan.dueDate.getTime() + 21 * 86_400_000);
    const updatedLoan = await this.prisma.loan.update({
      where: { id: dto.loanId },
      data: { renewedCount: loan.renewedCount + 1, dueDate: newDueDate }
    });

    await this.auditService.log({
      actorUserId,
      action: AuditAction.RENEW,
      entityType: 'Loan',
      entityId: loan.id,
      description: `Loan ${loan.id} renewed, new due date ${newDueDate.toISOString()}`
    });

    return updatedLoan;
  }

  async listLoans(params: { page?: number; pageSize?: number; patronId?: string; status?: string }) {
    const { page = 1, pageSize = 20, patronId, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (patronId) where.patronId = patronId;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.loan.findMany({
        where,
        skip,
        take: pageSize,
        include: { itemCopy: { include: { catalogRecord: { select: { id: true, title: true } } } } },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.loan.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findLoanById(id: string) {
    const loan = await this.prisma.loan.findUnique({
      where: { id },
      include: { itemCopy: { include: { catalogRecord: true } } }
    });
    if (!loan) throw new NotFoundException('Loan not found');
    return loan;
  }
}
