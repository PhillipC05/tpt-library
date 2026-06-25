import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async list(params: { page?: number; pageSize?: number; libraryId?: string; status?: string; eventType?: string }) {
    const { page = 1, pageSize = 20, libraryId, status, eventType } = params;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (libraryId) where.libraryId = libraryId;
    if (status) where.status = status;
    if (eventType) where.eventType = eventType;

    const [data, total] = await Promise.all([
      this.prisma.event.findMany({
        where, skip, take: pageSize,
        include: { registrations: true },
        orderBy: { startsAt: 'asc' }
      }),
      this.prisma.event.count({ where })
    ]);

    return { data, meta: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) } };
  }

  async findById(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id }, include: { registrations: true } });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async create(dto: Record<string, unknown>) {
    return this.prisma.event.create({ data: dto as never });
  }

  async update(id: string, dto: Record<string, unknown>) {
    await this.findById(id);
    return this.prisma.event.update({ where: { id }, data: dto as never });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.event.delete({ where: { id } });
  }

  async register(eventId: string, patronId: string) {
    const event = await this.findById(eventId);
    if (event.capacity && event.registrations.length >= event.capacity) {
      throw new BadRequestException('Event is at capacity');
    }

    return this.prisma.eventRegistration.create({
      data: { eventId, patronId, status: 'REGISTERED', registeredAt: new Date() }
    });
  }

  async cancelRegistration(eventId: string, patronId: string) {
    const registration = await this.prisma.eventRegistration.findFirst({
      where: { eventId, patronId, status: 'REGISTERED' }
    });
    if (!registration) throw new NotFoundException('Registration not found');

    return this.prisma.eventRegistration.update({
      where: { id: registration.id },
      data: { status: 'CANCELLED', cancelledAt: new Date() }
    });
  }

  async checkIn(eventId: string, patronId: string) {
    const registration = await this.prisma.eventRegistration.findFirst({
      where: { eventId, patronId, status: 'REGISTERED' }
    });
    if (!registration) throw new NotFoundException('Registration not found');

    return this.prisma.eventRegistration.update({
      where: { id: registration.id },
      data: { status: 'CHECKED_IN', attendedAt: new Date() }
    });
  }
}
