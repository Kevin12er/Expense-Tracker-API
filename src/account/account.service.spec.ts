import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AccountService } from './account.service.js';
import { vi, describe, beforeEach, it, expect } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AccountService', () => {
  let service: AccountService;
  let prisma: any;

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
    type: 'E-WALLET',
    userId: 'user-1'
  }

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
  









});
