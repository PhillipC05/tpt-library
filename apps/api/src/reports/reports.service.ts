import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async circulationReport(libraryId?: string) {
    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;

    const [totalLoans, activeLoans, overdueLoans, returnedLoans, totalRenewals] = await Promise.all([
      this.prisma.loan.count({ where }),
      this.prisma.loan.count({ where: { ...where, status: 'ACTIVE' } }),
      this.prisma.loan.count({ where: { ...where, status: 'OVERDUE' } }),
      this.prisma.loan.count({ where: { ...where, status: 'RETURNED' } }),
      this.prisma.loan.aggregate({ where, _sum: { renewedCount: true } })
    ]);

    return {
      totalLoans,
      activeLoans,
      overdueLoans,
      returnedLoans,
      totalRenewals: totalRenewals._sum.renewedCount ?? 0
    };
  }

  async inventoryReport(libraryId?: string) {
    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;

    const [totalItems, availableItems, checkedOutItems, onHoldItems, inRepairItems, lostItems] = await Promise.all([
      this.prisma.itemCopy.count({ where }),
      this.prisma.itemCopy.count({ where: { ...where, status: 'AVAILABLE' } }),
      this.prisma.itemCopy.count({ where: { ...where, status: 'CHECKED_OUT' } }),
      this.prisma.itemCopy.count({ where: { ...where, status: 'ON_HOLD' } }),
      this.prisma.itemCopy.count({ where: { ...where, status: 'IN_REPAIR' } }),
      this.prisma.itemCopy.count({ where: { ...where, status: 'LOST' } })
    ]);

    return { totalItems, availableItems, checkedOutItems, onHoldItems, inRepairItems, lostItems };
  }

  async patronReport(libraryId?: string) {
    const where: Record<string, unknown> = { status: 'ACTIVE' };

    const [totalPatrons, totalUsers] = await Promise.all([
      this.prisma.patronProfile.count({ where: libraryId ? { libraryId } : {} }),
      this.prisma.user.count({ where })
    ]);

    return { totalPatrons, totalUsers };
  }

  async finesReport(libraryId?: string) {
    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;

    const [totalFines, openFines, paidFines, waivedFines, totalAmount] = await Promise.all([
      this.prisma.fine.count({ where }),
      this.prisma.fine.count({ where: { ...where, status: 'OPEN' } }),
      this.prisma.fine.count({ where: { ...where, status: 'PAID' } }),
      this.prisma.fine.count({ where: { ...where, status: 'WAIVED' } }),
      this.prisma.fine.aggregate({ where, _sum: { amount: true, paidAmount: true } })
    ]);

    return {
      totalFines,
      openFines,
      paidFines,
      waivedFines,
      totalAmount: totalAmount._sum.amount ?? 0,
      totalPaid: totalAmount._sum.paidAmount ?? 0
    };
  }

  async eventsReport(libraryId?: string) {
    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;

    const [totalEvents, publishedEvents, totalRegistrations] = await Promise.all([
      this.prisma.event.count({ where }),
      this.prisma.event.count({ where: { ...where, status: 'PUBLISHED' } }),
      this.prisma.eventRegistration.count({ where: {} })
    ]);

    return { totalEvents, publishedEvents, totalRegistrations };
  }
}
