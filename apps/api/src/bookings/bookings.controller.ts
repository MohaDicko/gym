// apps/api/src/bookings/bookings.controller.ts
import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Prisma, Booking } from '@prisma/client';
import { Request } from 'express';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  async findAll(@Req() req: Request): Promise<Booking[]> {
    const tenantId = (req as any).user?.tenantId;
    return this.bookingsService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@Req() req: Request, @Param('id') id: string): Promise<Booking> {
    const tenantId = (req as any).user?.tenantId;
    return this.bookingsService.findOne(tenantId, id);
  }

  @Get('user/:userId')
  async findByUser(@Req() req: Request, @Param('userId') userId: string): Promise<Booking[]> {
    const tenantId = (req as any).user?.tenantId;
    return this.bookingsService.findByUser(tenantId, userId);
  }

  @Get('class/:classId')
  async findByClass(@Req() req: Request, @Param('classId') classId: string): Promise<Booking[]> {
    const tenantId = (req as any).user?.tenantId;
    return this.bookingsService.findByClass(tenantId, classId);
  }

  @Post()
  async create(
    @Req() req: Request,
    @Body() data: Prisma.BookingUncheckedCreateInput,
  ): Promise<Booking> {
    const tenantId = (req as any).user?.tenantId;
    return this.bookingsService.create(tenantId, data);
  }

  @Delete(':id')
  async remove(@Req() req: Request, @Param('id') id: string): Promise<Booking> {
    const tenantId = (req as any).user?.tenantId;
    return this.bookingsService.remove(tenantId, id);
  }
}
