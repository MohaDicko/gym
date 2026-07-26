import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
const request = require('supertest');
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma.service';
import * as bcrypt from 'bcryptjs';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  // Configuration du Mock Prisma
  const mockPrismaService: any = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    tenant: {
      create: jest.fn(),
    },
    $transaction: jest.fn(async (cb: any) => {
      return cb(mockPrismaService);
    }),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    
    // Reproduire la configuration de main.ts
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('/auth/register (POST)', () => {
    it('should create a tenant and a user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.tenant.create.mockResolvedValue({ id: 'tenant-1', name: 'My Gym' });
      mockPrismaService.user.create.mockResolvedValue({
        id: 'user-1',
        email: 'e2e@test.com',
        role: 'OWNER',
        tenantId: 'tenant-1',
        firstName: 'End2End',
      });

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          gymName: 'My Gym',
          firstName: 'End2End',
          lastName: 'Tester',
          email: 'e2e@test.com',
          password: 'Password123!',
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe('e2e@test.com');
    });

    it('should fail with 400 if validation fails (e.g. missing gymName)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'e2e@test.com',
          password: 'Password123!',
        })
        .expect(400);

      expect(response.body.message).toContain('gymName must be a string');
    });
  });

  describe('/auth/login (POST)', () => {
    it('should login an existing user', async () => {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'e2e@test.com',
        password: hashedPassword,
        role: 'OWNER',
        tenantId: 'tenant-1',
      });

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'e2e@test.com',
          password: 'Password123!',
        })
        .expect(200);

      expect(response.body).toHaveProperty('access_token');
    });
  });
});
