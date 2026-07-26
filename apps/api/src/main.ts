// apps/api/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const cookieParser = require('cookie-parser');

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] });
  const config = app.get(ConfigService);
  const port = config.get<number>('PORT') || 3001;
  const logger = new Logger('Bootstrap');

  // Sécurisation des headers HTTP avec Helmet
  app.use(helmet());

  // Cookie parser pour support des cookies HttpOnly
  app.use(cookieParser());

  // Validation globale : rejette les champs inconnus, transforme les types
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // CORS : autoriser le frontend Next.js
  app.enableCors({
    origin: config.get<string>('FRONTEND_URL') || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id'],
  });

  // ── Swagger / OpenAPI ──────────────────────────────────────────────────────
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Gyme SAAS — API')
    .setDescription(
      'API REST multi-tenant pour la gestion de salles de sport. ' +
      'Authentification via JWT Bearer (Header: `Authorization: Bearer <token>`).',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'JWT',
    )
    .addTag('auth', 'Authentification, profil et gestion des membres')
    .addTag('gyms', 'Gestion des salles de sport')
    .addTag('classes', 'Gestion des cours')
    .addTag('bookings', 'Réservations de cours')
    .addTag('memberships', 'Abonnements membres')
    .addTag('payments', 'Paiements Stripe')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // Conserve le token JWT entre les refreshs
    },
  });
  // ──────────────────────────────────────────────────────────────────────────

  await app.listen(port);
  logger.log(`🚀 API listening on http://localhost:${port}`);
  logger.log(`📖 Swagger disponible sur http://localhost:${port}/api`);
}
bootstrap();

