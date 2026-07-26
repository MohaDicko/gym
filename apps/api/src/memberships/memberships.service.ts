// apps/api/src/memberships/memberships.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma, Membership } from '@prisma/client';

@Injectable()
export class MembershipsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll(tenantId: string): Promise<Membership[]> {
    return this.prisma.membership.findMany({
      where: {
        user: { tenantId },
      },
      include: { user: true },
    });
  }

  async findOne(tenantId: string, id: string): Promise<Membership> {
    const membership = await this.prisma.membership.findFirst({
      where: {
        id,
        user: { tenantId },
      },
      include: { user: true },
    });
    if (!membership) {
      throw new NotFoundException(`Membership with id ${id} not found`);
    }
    return membership;
  }

  async findByUser(tenantId: string, userId: string): Promise<Membership[]> {
    return this.prisma.membership.findMany({
      where: {
        userId,
        user: { tenantId },
      },
      include: { user: true },
    });
  }

  async create(tenantId: string, data: Prisma.MembershipUncheckedCreateInput): Promise<Membership> {
    // Verify user belongs to the target tenant
    const user = await this.prisma.user.findFirst({
      where: { id: data.userId, tenantId },
    });
    if (!user) {
      throw new NotFoundException(`User not found in this tenant`);
    }
    return this.prisma.membership.create({
      data,
      include: { user: true },
    });
  }

  async update(tenantId: string, id: string, data: Prisma.MembershipUncheckedUpdateInput): Promise<Membership> {
    await this.findOne(tenantId, id); // validates tenant ownership
    return this.prisma.membership.update({
      where: { id },
      data,
      include: { user: true },
    });
  }

  async remove(tenantId: string, id: string): Promise<Membership> {
    await this.findOne(tenantId, id); // validates tenant ownership
    return this.prisma.membership.delete({ where: { id } });
  }
}
