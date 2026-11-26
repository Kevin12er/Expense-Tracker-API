import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { vi, describe, beforeEach, it, expect } from 'vitest';
import { CategoriesService } from './categories.service.js';
import { PrismaService } from '../prisma/prisma.service.js';


describe('CategoriesService', () => {
  let service: CategoriesService;
  let prisma: any;

  const mockPrismaService = {
    category: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    const moduleTest: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = moduleTest.get<CategoriesService>(CategoriesService);
    prisma = moduleTest.get(PrismaService);

    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

 
  describe('create', () => {
    const mockUserId = 'user-uuid-123';
    const createDto = {
      name: 'Makanan',
    };

    it('berhasil membuat kategori baru jika memang kategori belum ada', async () => {
      prisma.category.findUnique.mockResolvedValue(null);
      prisma.category.create.mockResolvedValue({
        id: 'cat-1',
        name: 'Makanan',
        userId: mockUserId,
      });

      const result = await service.create(createDto, mockUserId);

      expect(prisma.category.findUnique).toHaveBeenCalledWith({
        where: { name: 'Makanan' },
      });

      expect(prisma.category.create).toHaveBeenCalledWith({
        data: { name: 'Makanan', userId: mockUserId },
      });

      expect(result).toEqual({
        id: 'cat-1',
        name: 'Makanan',
        userId: mockUserId,
      });
    });

    it('melempar ConflictException jika nama kategori sudah ada', async () => {
      prisma.category.findUnique.mockResolvedValue({
        id: 'cat-1',
        name: 'Makanan',
      });

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(
        ConflictException,
      );
    });
  });




});
