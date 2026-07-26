// apps/api/src/gyms/gyms.controller.ts
import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Req } from '@nestjs/common';
import { GymsService } from './gyms.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';

class CreateGymDto {
  name!: string;
  address?: string;
  phone?: string;
}

class UpdateGymDto {
  name?: string;
  address?: string;
  phone?: string;
}

@Controller('gyms')
@UseGuards(JwtAuthGuard)
export class GymsController {
  constructor(private readonly gymsService: GymsService) {}

  @Get()
  findAll(@Req() req: Request) {
    const tenantId = (req as any).user?.tenantId;
    return this.gymsService.findAll(tenantId);
  }

  @Get(':id')
  findOne(@Req() req: Request, @Param('id') id: string) {
    const tenantId = (req as any).user?.tenantId;
    return this.gymsService.findOne(tenantId, id);
  }

  @Post()
  create(@Req() req: Request, @Body() dto: CreateGymDto) {
    const tenantId = (req as any).user?.tenantId;
    return this.gymsService.create(tenantId, dto);
  }

  @Put(':id')
  update(@Req() req: Request, @Param('id') id: string, @Body() dto: UpdateGymDto) {
    const tenantId = (req as any).user?.tenantId;
    return this.gymsService.update(tenantId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) {
    const tenantId = (req as any).user?.tenantId;
    return this.gymsService.remove(tenantId, id);
  }
}
