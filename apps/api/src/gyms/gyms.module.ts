// apps/api/src/gyms/gyms.module.ts
import { Module } from '@nestjs/common';
import { GymsService } from './gyms.service';
import { GymsController } from './gyms.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [GymsController],
  providers: [GymsService, PrismaService],
})
export class GymsModule {}
