import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GymsService } from './gyms.service';
import { PrismaService } from '../prisma.service';

describe('GymsService', () => {
  let service: GymsService;
  let prisma: {
    gym: {
      findMany: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      gym: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GymsService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<GymsService>(GymsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all gyms for a given tenant', async () => {
      const mockGyms = [
        { id: '1', name: 'Fitness Park Paris', tenantId: 'tenant-123' },
      ];
      prisma.gym.findMany.mockResolvedValue(mockGyms);

      const result = await service.findAll('tenant-123');
      expect(result).toEqual(mockGyms);
      expect(prisma.gym.findMany).toHaveBeenCalledWith({
        where: { tenantId: 'tenant-123' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a gym if found', async () => {
      const mockGym = { id: 'gym-1', name: 'Gym Central', tenantId: 'tenant-1' };
      prisma.gym.findFirst.mockResolvedValue(mockGym);

      const result = await service.findOne('tenant-1', 'gym-1');
      expect(result).toEqual(mockGym);
    });

    it('should throw NotFoundException if gym not found', async () => {
      prisma.gym.findFirst.mockResolvedValue(null);

      await expect(service.findOne('tenant-1', 'nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new gym associated with the tenant', async () => {
      const createData = { name: 'New Gym', address: '10 Rue de la Paix', phone: '0102030405' };
      const createdGym = { id: 'gym-new', ...createData, tenantId: 'tenant-1' };
      prisma.gym.create.mockResolvedValue(createdGym);

      const result = await service.create('tenant-1', createData);
      expect(result).toEqual(createdGym);
      expect(prisma.gym.create).toHaveBeenCalledWith({
        data: { ...createData, tenantId: 'tenant-1' },
      });
    });
  });
});
