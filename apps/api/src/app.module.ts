import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { GymsModule } from './gyms/gyms.module';
import { MembershipsModule } from './memberships/memberships.module';
import { ClassesModule } from './classes/classes.module';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentsModule } from './payments/payments.module';
import { MailModule } from './mail/mail.module';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Rate limiting global : 60 requêtes par minute par IP
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 secondes
        limit: 60,  // max 60 requêtes par fenêtre
      },
    ]),
    AuthModule,
    GymsModule,
    MembershipsModule,
    ClassesModule,
    BookingsModule,
    PaymentsModule,
    MailModule,
  ],
  providers: [
    PrismaService,
    // Applique ThrottlerGuard globalement à toutes les routes
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
