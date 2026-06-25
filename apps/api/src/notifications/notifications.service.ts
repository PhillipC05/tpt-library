import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async list(params: { page?: number; pageSize?: number; patronId?: string; userId?: string; status?: string; template?: string }) {
    const { page = 1, pageSize = 20, patronId, userId, status, template } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (patronId) where.patronId = patronId;
    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (template) where.template = template;

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({ where, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.notification.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });
    if (!notification) throw new NotFoundException('Notification not found');
    return notification;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.notification.create({ data: dto as never });
  }

  async updateStatus(id: string, status: string) {
    await this.findById(id);
    const updates: Record<string, unknown> = { status };
    if (status === 'SENT') updates.sentAt = new Date();
    if (status === 'DELIVERED') updates.deliveredAt = new Date();
    if (status === 'FAILED') updates.failedAt = new Date();
    return this.prisma.notification.update({ where: { id }, data: updates as never });
  }
}
