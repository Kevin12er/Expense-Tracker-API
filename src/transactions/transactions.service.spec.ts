import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { vi, describe, beforeEach, it, expect } from 'vitest';
import { TransactionsService } from './transactions.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let prisma: any;

  // Mocking PrismaService untuk mengisolasi service dari DB
  const mockPrismaService = {
    category: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
    account: {
      findFirst: vi.fn(),
    },
    transaction: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    prisma = module.get(PrismaService);

    // Reset rekaman panggil mock sebelum setiap tes berjalan
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const mockUserId = 'user-uuid-123';
    const createDto = {
      description: 'Makan Siang',
      amount: 50000,
      categoryId: 'cat-uuid-1',
      accountId: 'acc-uuid-1',
    };

    it('berhasil membuat transaksi jika category dan account ditemukan', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue({ id: 'cat-uuid-1', name: 'Makanan' });
      mockPrismaService.account.findFirst.mockResolvedValue({ id: 'acc-uuid-1', name: 'Dompet' });
      mockPrismaService.transaction.create.mockResolvedValue({ id: 'tx-1', ...createDto, userId: mockUserId });

      const result = await service.create(createDto, mockUserId);

      expect(prisma.category.findUnique).toHaveBeenCalledWith({
        where: { id: createDto.categoryId, userId: mockUserId },
      });
      expect(prisma.account.findFirst).toHaveBeenCalledWith({
        where: { id: createDto.accountId, userId: mockUserId },
      });
      expect(result).toHaveProperty('id', 'tx-1');
    });

    it('gagal membuat transaksi jika category tidak ditemukan (throw NotFoundException)', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('gagal membuat transaksi jika account tidak ditemukan (throw NotFoundException)', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue({ id: 'cat-uuid-1' });
      mockPrismaService.account.findFirst.mockResolvedValue(null);

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    const mockUserId = 'user-uuid-123';

    it('mengembalikan daftar transaksi milik user', async () => {
      const mockTransactions = [
        { id: 'tx-1', description: 'Makan', amount: 50000, userId: mockUserId },
      ];
      mockPrismaService.transaction.findMany.mockResolvedValue(mockTransactions);

      const result = await service.findAll(mockUserId);

      expect(prisma.transaction.findMany).toHaveBeenCalledWith({
        include: { category: true, account: true },
        where: { userId: mockUserId },
      });
      expect(result).toEqual(mockTransactions);
    });
  });

  describe('findOne', () => {
    const mockUserId = 'user-uuid-123';
    const mockTxId = 'tx-1';

    it('mengembalikan detail transaksi jika ditemukan', async () => {
      const mockTx = { id: mockTxId, description: 'Makan', amount: 50000, userId: mockUserId };
      mockPrismaService.transaction.findFirst.mockResolvedValue(mockTx);

      const result = await service.findOne(mockTxId, mockUserId);

      expect(result).toEqual(mockTx);
    });

    it('throw NotFoundException jika transaksi tidak ditemukan', async () => {
      mockPrismaService.transaction.findFirst.mockResolvedValue(null);

      await expect(service.findOne(mockTxId, mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const mockUserId = 'user-uuid-123';
    const mockTxId = 'tx-1';
    const updateDto = { description: 'Makan Malam Baru' };

    it('berhasil update transaksi jika transaksi ada', async () => {
      const existingTx = { id: mockTxId, description: 'Makan Siang', userId: mockUserId };
      const updatedTx = { id: mockTxId, description: 'Makan Malam Baru', userId: mockUserId };

      mockPrismaService.transaction.findFirst.mockResolvedValue(existingTx);
      mockPrismaService.transaction.update.mockResolvedValue(updatedTx);

      const result = await service.update(mockTxId, updateDto, mockUserId);

      expect(result).toEqual(updatedTx);
    });

    it('gagal update jika categoryId baru tidak ditemukan', async () => {
      const existingTx = { id: mockTxId, description: 'Makan', userId: mockUserId };
      mockPrismaService.transaction.findFirst.mockResolvedValue(existingTx);
      mockPrismaService.category.findFirst.mockResolvedValue(null);

      await expect(
        service.update(mockTxId, { categoryId: 'invalid-cat' }, mockUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('gagal update jika accountId baru tidak ditemukan', async () => {
      const existingTx = { id: mockTxId, description: 'Makan', userId: mockUserId };
      mockPrismaService.transaction.findFirst.mockResolvedValue(existingTx);
      mockPrismaService.category.findFirst.mockResolvedValue({ id: 'cat-1' });
      mockPrismaService.account.findFirst.mockResolvedValue(null);

      await expect(
        service.update(mockTxId, { accountId: 'invalid-acc' }, mockUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    const mockUserId = 'user-uuid-123';
    const mockTxId = 'tx-1';

    it('berhasil menghapus transaksi jika transaksi ada', async () => {
      const existingTx = { id: mockTxId, description: 'Makan', userId: mockUserId };
      mockPrismaService.transaction.findFirst.mockResolvedValue(existingTx);
      mockPrismaService.transaction.delete.mockResolvedValue(existingTx);

      const result = await service.remove(mockTxId, mockUserId);

      expect(prisma.transaction.delete).toHaveBeenCalledWith({
        where: { id: mockTxId, userId: mockUserId },
      });
      expect(result).toEqual(existingTx);
    });
  });
});
