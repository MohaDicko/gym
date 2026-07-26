// apps/api/src/gyms/gyms.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Gym, Prisma } from '@prisma/client';

@Injectable()
export class GymsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string): Promise<Gym[]> {
    return this.prisma.gym.findMany({ where: { tenantId } });
  }

  async findOne(tenantId: string, id: string): Promise<Gym> {
    const gym = await this.prisma.gym.findFirst({ where: { id, tenantId } });
    if (!gym) throw new NotFoundException(`Gym #${id} introuvable`);
    return gym;
  }

  async create(tenantId: string, data: { name: string; address?: string; phone?: string }): Promise<Gym> {
    return this.prisma.gym.create({
      data: { ...data, tenantId },
    });
  }

  async update(tenantId: string, id: string, data: { name?: string; address?: string; phone?: string }): Promise<Gym> {
    await this.findOne(tenantId, id); // vérifie ownership
    return this.prisma.gym.update({ where: { id }, data });
  }

  async remove(tenantId: string, id: string): Promise<Gym> {
    await this.findOne(tenantId, id); // vérifie ownership
    return this.prisma.gym.delete({ where: { id } });
  }
}
