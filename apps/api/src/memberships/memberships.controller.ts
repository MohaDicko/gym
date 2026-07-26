// apps/api/src/memberships/memberships.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { MembershipsService } from './memberships.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Prisma, Membership } from '@prisma/client';
import { Request } from 'express';

@Controller('memberships')
@UseGuards(JwtAuthGuard)
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Get()
  async findAll(@Req() req: Request): Promise<Membership[]> {
    const tenantId = (req as any).user?.tenantId;
    return this.membershipsService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@Req() req: Request, @Param('id') id: string): Promise<Membership> {
    const tenantId = (req as any).user?.tenantId;
    return this.membershipsService.findOne(tenantId, id);
  }

  @Get('user/:userId')
  async findByUser(@Req() req: Request, @Param('userId') userId: string): Promise<Membership[]> {
    const tenantId = (req as any).user?.tenantId;
    return this.membershipsService.findByUser(tenantId, userId);
  }

  @Post()
  async create(
    @Req() req: Request,
    @Body() data: Prisma.MembershipUncheckedCreateInput,
  ): Promise<Membership> {
    const tenantId = (req as any).user?.tenantId;
    return this.membershipsService.create(tenantId, data);
  }

  @Put(':id')
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() data: Prisma.MembershipUncheckedUpdateInput,
  ): Promise<Membership> {
    const tenantId = (req as any).user?.tenantId;
    return this.membershipsService.update(tenantId, id, data);
  }

  @Delete(':id')
  async remove(@Req() req: Request, @Param('id') id: string): Promise<Membership> {
    const tenantId = (req as any).user?.tenantId;
    return this.membershipsService.remove(tenantId, id);
  }
}
