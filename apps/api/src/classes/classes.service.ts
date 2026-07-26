// apps/api/src/classes/classes.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma, Class } from '@prisma/client';

@Injectable()
export class ClassesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll(tenantId: string): Promise<Class[]> {
    return this.prisma.class.findMany({
      where: { tenantId },
      include: { bookings: true },
      orderBy: { schedule: 'asc' },
    });
  }

  async findOne(tenantId: string, id: string): Promise<Class> {
    const cls = await this.prisma.class.findFirst({
      where: { id, tenantId },
      include: { bookings: true },
    });
    if (!cls) {
      throw new NotFoundException(`Class with id ${id} not found`);
    }
    return cls;
  }

  async create(tenantId: string, data: Prisma.ClassUncheckedCreateInput): Promise<Class> {
    return this.prisma.class.create({
      data: { ...data, tenantId },
      include: { bookings: true },
    });
  }

  async update(tenantId: string, id: string, data: Prisma.ClassUncheckedUpdateInput): Promise<Class> {
    await this.findOne(tenantId, id); // validates tenant ownership
    return this.prisma.class.update({
      where: { id },
      data,
      include: { bookings: true },
    });
  }

  async remove(tenantId: string, id: string): Promise<Class> {
    await this.findOne(tenantId, id); // validates tenant ownership
    return this.prisma.class.delete({ where: { id } });
  }
}
