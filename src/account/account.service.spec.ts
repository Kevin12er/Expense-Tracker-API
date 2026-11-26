import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AccountService } from './account.service.js';
import { vi, describe, beforeEach, it, expect } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAccountDto } from '../account/dto/create-account.dto.js';
import { PaymentMethod } from '../generated/prisma/enums.js';

describe('AccountService', () => {
  let service: AccountService;

  const mockPrismaService = {
    account: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  const mockAccount = {
    id: 'account-1',
    name: 'Kevin Langga',
    accountNumber: '1234567890',
    type: PaymentMethod.E_WALLET,
    userId: 'user-1',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AccountService>(AccountService);

    // Reset rekaman panggil mock sebelum setiap tes berjalan
    vi.clearAllMocks();
  });

  //--------- create -------------
  describe('create', () => {
    const dto: CreateAccountDto = {
      name: 'Kevin Langga',
      accountNumber: '1234567890',
      type: PaymentMethod.E_WALLET,
    };

    it('Membuat account baru', async () => {
      mockPrismaService.account.create.mockResolvedValue(mockAccount);
      const result = await service.create(dto, mockAccount.userId);

      //expect
      expect(result).toEqual(mockAccount);
      expect(mockPrismaService.account.create).toHaveBeenCalledWith({
        data: {
          name: 'Kevin Langga',
          accountNumber: '1234567890',
          type: PaymentMethod.E_WALLET,
          user: {
            connect: {
              id: mockAccount.userId,
            },
          },
        },
      });
    });
  });

  //--------- find All ----------
  describe('findAll', () => {
    it('Mengembalikan isi dari account user', async () => {
      const daftar = [mockAccount];
      mockPrismaService.account.findMany.mockResolvedValue(daftar);

      const hasil = await service.findAll(mockAccount.userId);

      expect(hasil).toEqual(daftar);
      expect(mockPrismaService.account.findMany).toHaveBeenCalledWith({
        where: {
          userId: mockAccount.userId,
        },
      });
    });
  });

  //---------- find One ------------
  describe('findOne', () => {
    it('Mengembalikan account jika ditemukan', async () => {
      const akun = mockAccount;
      mockPrismaService.account.findFirst.mockResolvedValue(akun);

      const hasil = await service.findOne('1', 'u1');
      expect(hasil).toEqual(akun);
    });

    it('Lempar NotFoundExecption', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue(null);

      await expect(service.findOne('1', 'u1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  //----------- update --------------
  describe('Update', () => {
    it('Mengubah nama account kalau ketemu', async () => {
      const diubah = { id: '1', name: 'Kevin Langga', userId: 'u1' };
      mockPrismaService.account.findFirst.mockResolvedValue({ id: '1' });
      mockPrismaService.account.update.mockResolvedValue(diubah);

      const hasil = await service.update('1', { name: 'Kevin Langga' }, 'u1');
      expect(hasil).toEqual(diubah);
      expect(mockPrismaService.account.update).toHaveBeenCalledWith({
        where: {
          id: '1',
          userId: 'u1',
        },
        data: {
          name: 'Kevin Langga',
        },
      });
    });

    it('Lempar NotFoundException jika acc tidak ditemukan', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue(null);

      await expect(
        service.update('1', { name: 'Kevin Langga' }, 'u1'),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaService.account.update).not.toHaveBeenCalled();
    });
  });

  //----------- Remove ---------------
  describe('Remove', () => {
    it('Menghapus account kalau ketemu', async () => {
      const dihapus = { id: '1', name: 'Kevin Langga', userId: 'u1' };
      mockPrismaService.account.findFirst.mockResolvedValue({ id: '1' });
      mockPrismaService.account.delete.mockResolvedValue(dihapus);

      const hasil = await service.remove('1', 'u1');

      expect(hasil).toEqual(dihapus);
      expect(mockPrismaService.account.delete).toHaveBeenCalledWith({
        where: {
          id: '1',
          userId: 'u1',
        },
      });
    });

    it('Lempar NotFoundException jika acc tidak ditemukan', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      await expect(service.remove('1', 'u1')).rejects.toThrow(
        NotFoundException,
      );

      expect(mockPrismaService.account.delete).not.toHaveBeenCalled();
    });
  });
});
