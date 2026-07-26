import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

// Mock dependencies
const mockPrismaService: any = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  tenant: {
    create: jest.fn(),
  },
  $transaction: jest.fn(async (cb) => {
    return cb(mockPrismaService);
  }),
};

const mockJwtService = {
  sign: jest.fn(() => 'mock-jwt-token'),
};

const mockMailService = {
  sendWelcomeEmail: jest.fn(),
};

const mockConfigService = {
  get: jest.fn((key) => {
    if (key === 'JWT_SECRET') return 'secret';
    return null;
  }),
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: MailService, useValue: mockMailService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should throw UnauthorizedException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.validateUser('test@test.com', 'password'))
        .rejects
        .toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      const hashed = await bcrypt.hash('password', 10);
      prisma.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'test@test.com',
        password: hashed,
      });

      await expect(service.validateUser('test@test.com', 'wrong-password'))
        .rejects
        .toThrow(UnauthorizedException);
    });

    it('should return user if credentials are valid', async () => {
      const hashed = await bcrypt.hash('password', 10);
      const mockUser = {
        id: '1',
        email: 'test@test.com',
        password: hashed,
      };
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.validateUser('test@test.com', 'password');
      expect(result.id).toBe('1');
      expect(result.email).toBe('test@test.com');
    });
  });

  describe('login', () => {
    it('should return a token', async () => {
      const mockUser: any = {
        id: '1',
        email: 'test@test.com',
        password: 'hashed-password',
        role: 'OWNER',
        tenantId: 'tenant-1',
        firstName: 'Test',
        lastName: 'User',
      };

      const result = await service.login(mockUser);

      expect(result.access_token).toBe('mock-jwt-token');
      expect(result.user.email).toBe('test@test.com');
      // The password should be stripped from the returned user object payload (it's not even passed to payload)
      expect((result.user as any).password).toBeUndefined();
    });
  });
});
