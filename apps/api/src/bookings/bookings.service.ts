// apps/api/src/bookings/bookings.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma, Booking } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll(tenantId: string): Promise<Booking[]> {
    return this.prisma.booking.findMany({
      where: {
        user: { tenantId },
      },
      include: { class: true, user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string): Promise<Booking> {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id,
        user: { tenantId },
      },
      include: { class: true, user: true },
    });
    if (!booking) {
      throw new NotFoundException(`Booking with id ${id} not found`);
    }
    return booking;
  }

  async findByUser(tenantId: string, userId: string): Promise<Booking[]> {
    return this.prisma.booking.findMany({
      where: {
        userId,
        user: { tenantId },
      },
      include: { class: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByClass(tenantId: string, classId: string): Promise<Booking[]> {
    return this.prisma.booking.findMany({
      where: {
        classId,
        class: { tenantId },
      },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(tenantId: string, data: Prisma.BookingUncheckedCreateInput): Promise<Booking> {
    // Check class capacity before creating booking
    const cls = await this.prisma.class.findFirst({
      where: { id: data.classId, tenantId },
      include: { bookings: true },
    });
    if (!cls) {
      throw new NotFoundException(`Class with id ${data.classId} not found`);
    }
    if (cls.bookings.length >= cls.capacity) {
      throw new BadRequestException('This class is full, no more bookings available');
    }
    // Prevent duplicate bookings
    const existing = await this.prisma.booking.findFirst({
      where: {
        classId: data.classId,
        userId: data.userId,
        user: { tenantId },
      },
    });
    if (existing) {
      throw new BadRequestException('User already booked this class');
    }
    return this.prisma.booking.create({
      data,
      include: { class: true, user: true },
    });
  }

  async remove(tenantId: string, id: string): Promise<Booking> {
    const booking = await this.findOne(tenantId, id); // validates tenant ownership
    return this.prisma.booking.delete({ where: { id: booking.id } });
  }
}
