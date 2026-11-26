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
    it('Mengembalikan isi dari account user', async () =>{
      const daftar = mockAccount.userId
      mockPrismaService.account.findMany.mockRejectedValue(daftar)

      const hasil = await service.findAll(mockAccount.userId)

      expect(hasil).toEqual(daftar)
      expect(mockPrismaService.account.findMany).toHaveBeenCalledWith({
        where: {
            userId: mockAccount.userId
        }
      })
    })
  });

  //---------- find One ------------
  


});
