import { Test, TestingModule } from '@nestjs/testing';
import { vi, describe, beforeEach, it, expect } from 'vitest';
import { TransactionsController } from './transactions.controller.js';
import { TransactionsService } from './transactions.service.js';
import { AuthGuard } from '../auth/auth.guard.js';

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let service: TransactionsService;

  const mockTransactionsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  const mockRequest = {
    user: {
      sub: 'user-uuid-123',
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        {
          provide: TransactionsService,
          useValue: mockTransactionsService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<TransactionsController>(TransactionsController);
    service = module.get<TransactionsService>(TransactionsService);

    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create() memanggil service.create dengan userId dari JWT', async () => {
    const dto = {
      description: 'Kopi',
      amount: 20000,
      categoryId: 'cat-1',
      accountId: 'acc-1',
    };
    mockTransactionsService.create.mockResolvedValue({ id: 'tx-1', ...dto });

    const result = await controller.create(dto, mockRequest as any);

    expect(service.create).toHaveBeenCalledWith(dto, 'user-uuid-123');
    expect(result).toHaveProperty('id', 'tx-1');
  });

  it('findAll() memanggil service.findAll dengan userId dari JWT', async () => {
    mockTransactionsService.findAll.mockResolvedValue([]);

    await controller.findAll(mockRequest as any);

    expect(service.findAll).toHaveBeenCalledWith('user-uuid-123');
  });

  it('findOne() memanggil service.findOne dengan id dan userId dari JWT', async () => {
    mockTransactionsService.findOne.mockResolvedValue({ id: 'tx-1' });

    await controller.findOne('tx-1', mockRequest as any);

    expect(service.findOne).toHaveBeenCalledWith('tx-1', 'user-uuid-123');
  });

  it('update() memanggil service.update dengan id, dto, dan userId dari JWT', async () => {
    const dto = { description: 'Kopi Susu' };
    mockTransactionsService.update.mockResolvedValue({ id: 'tx-1', ...dto });

    await controller.update('tx-1', dto, mockRequest as any);

    expect(service.update).toHaveBeenCalledWith('tx-1', dto, 'user-uuid-123');
  });

  it('remove() memanggil service.remove dengan id dan userId dari JWT', async () => {
    mockTransactionsService.remove.mockResolvedValue({ id: 'tx-1' });

    await controller.remove('tx-1', mockRequest as any);

    expect(service.remove).toHaveBeenCalledWith('tx-1', 'user-uuid-123');
  });
});
