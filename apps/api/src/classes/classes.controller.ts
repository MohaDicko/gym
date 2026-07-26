// apps/api/src/classes/classes.controller.ts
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
import { ClassesService } from './classes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Prisma, Class } from '@prisma/client';
import { Role } from '../auth/role.enum';
import { Request } from 'express';

@Controller('classes')
@UseGuards(JwtAuthGuard)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  async findAll(@Req() req: Request): Promise<Class[]> {
    const tenantId = (req as any).user?.tenantId;
    return this.classesService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@Req() req: Request, @Param('id') id: string): Promise<Class> {
    const tenantId = (req as any).user?.tenantId;
    return this.classesService.findOne(tenantId, id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  async create(
    @Req() req: Request,
    @Body() data: Prisma.ClassUncheckedCreateInput,
  ): Promise<Class> {
    const tenantId = (req as any).user?.tenantId;
    return this.classesService.create(tenantId, data);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() data: Prisma.ClassUncheckedUpdateInput,
  ): Promise<Class> {
    const tenantId = (req as any).user?.tenantId;
    return this.classesService.update(tenantId, id, data);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async remove(@Req() req: Request, @Param('id') id: string): Promise<Class> {
    const tenantId = (req as any).user?.tenantId;
    return this.classesService.remove(tenantId, id);
  }
}
