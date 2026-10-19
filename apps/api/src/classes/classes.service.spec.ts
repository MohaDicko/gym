import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { PrismaService } from '../prisma.service';

describe('ClassesService', () => {
  let service: ClassesService;
  let prisma: {
    class: {
      findMany: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      class: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClassesService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<ClassesService>(ClassesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all classes ordered by schedule for a tenant', async () => {
      const mockClasses = [
        { id: 'c1', name: 'Yoga Vinyasa', schedule: new Date(), tenantId: 'tenant-1', bookings: [] },
      ];
      prisma.class.findMany.mockResolvedValue(mockClasses);

      const result = await service.findAll('tenant-1');
      expect(result).toEqual(mockClasses);
      expect(prisma.class.findMany).toHaveBeenCalledWith({
        where: { tenantId: 'tenant-1' },
        include: { bookings: true },
        orderBy: { schedule: 'asc' },
      });
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException when class does not exist', async () => {
      prisma.class.findFirst.mockResolvedValue(null);

      await expect(service.findOne('tenant-1', 'invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
