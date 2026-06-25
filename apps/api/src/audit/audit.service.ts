import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditAction, AuditActorType } from '@prisma/client';

export interface AuditLogInput {
  libraryId?: string;
  actorUserId?: string;
  actorType?: AuditActorType;
  action: AuditAction;
  entityType: string;
  entityId?: string;
  description: string;
  request?: { ip?: string; socket?: { remoteAddress?: string }; headers?: Record<string, string | string[] | undefined> };
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(input: AuditLogInput) {
    return this.prisma.auditLog.create({
      data: {
        libraryId: input.libraryId,
        actorUserId: input.actorUserId,
        actorType: input.actorType ?? AuditActorType.USER,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        description: input.description,
        ipAddress: input.request?.ip ?? input.request?.socket?.remoteAddress,
        userAgent: typeof input.request?.headers?.['user-agent'] === 'string' ? input.request.headers['user-agent'] : undefined,
        metadata: input.metadata as unknown as Record<string, string>
      }
    });
  }

  async findMany(params: {
    page?: number;
    pageSize?: number;
    actorUserId?: string;
    entityType?: string;
    action?: AuditAction;
  }) {
    const { page = 1, pageSize = 50, actorUserId, entityType, action } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (actorUserId) where.actorUserId = actorUserId;
    if (entityType) where.entityType = entityType;
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.auditLog.count({ where })
    ]);

    return {
      data: logs,
      meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
    };
  }
}
