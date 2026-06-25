import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AcquisitionsService {
  constructor(private prisma: PrismaService) {}

  async listVendors(params: { page?: number; pageSize?: number; libraryId?: string; status?: string }) {
    const { page = 1, pageSize = 20, libraryId, status } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.vendor.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.vendor.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findVendorById(id: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { id }, include: { purchaseOrders: true } });
    if (!vendor) throw new NotFoundException('Vendor not found');
    return vendor;
  }

  async createVendor(dto: Record<string, unknown>) {
    return this.prisma.vendor.create({ data: dto as never });
  }

  async updateVendor(id: string, dto: Record<string, unknown>) {
    await this.findVendorById(id);
    return this.prisma.vendor.update({ where: { id }, data: dto as never });
  }

  async listPurchaseOrders(params: { page?: number; pageSize?: number; libraryId?: string; status?: string; vendorId?: string }) {
    const { page = 1, pageSize = 20, libraryId, status, vendorId } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;
    if (status) where.status = status;
    if (vendorId) where.vendorId = vendorId;

    const [data, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where, skip, take: pageSize,
        include: { vendor: { select: { id: true, name: true } }, items: true },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.purchaseOrder.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findPurchaseOrderById(id: string) {
    const order = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: { vendor: true, items: true }
    });
    if (!order) throw new NotFoundException('Purchase order not found');
    return order;
  }

  async createPurchaseOrder(dto: Record<string, unknown>) {
    return this.prisma.purchaseOrder.create({ data: dto as never });
  }

  async updatePurchaseOrder(id: string, dto: Record<string, unknown>) {
    await this.findPurchaseOrderById(id);
    return this.prisma.purchaseOrder.update({ where: { id }, data: dto as never });
  }

  async addPurchaseOrderItem(purchaseOrderId: string, dto: Record<string, unknown>) {
    await this.findPurchaseOrderById(purchaseOrderId);
    return this.prisma.purchaseOrderItem.create({ data: { ...dto, purchaseOrderId } as never });
  }

  async updatePurchaseOrderItem(itemId: string, dto: Record<string, unknown>) {
    return this.prisma.purchaseOrderItem.update({ where: { id: itemId }, data: dto as never });
  }
}
