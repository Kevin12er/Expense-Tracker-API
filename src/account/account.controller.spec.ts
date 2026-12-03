import { Test, TestingModule } from '@nestjs/testing';
import { AccountController } from './account.controller.js';
import { AccountService } from './account.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CreateAccountDto } from './dto/create-account.dto.js';

describe('AccountController', () => {
  let controller: AccountController;
  let accService: AccountService;

  const mockDatatest = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  }



  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AccountController],
      providers: [
        {
          provide: AccountService,
          useValue: mockDatatest,
        }
      ],
    })
    .overrideGuard(AuthGuard)
    .useValue({ canActivate: () => true })
    .compile();

    controller = module.get<AccountController>(AccountController);
    accService = module.get<AccountService>(AccountService)
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create() memanggil service.create dengan userId dan JWT', async () => {
    const mockDto: CreateAccountDto = {
      name: 'Kevin Langga',
      accountNumber: '123456789',
      type: 'E_WALLET' as any,
    }
    const mockRequest = {
      user: {sub: 'user-uuid-123'}
    }

    mockDatatest.create.mockResolvedValue({id: 'tx-1', ...mockDto})

    const result = await controller.create(mockDto, mockRequest)

    expect(accService.create).toHaveBeenCalledWith(mockDto, 'user-uuid-123')
    expect(result).toHaveProperty('id', 'tx-1')
  });

  it('findAll() memanggil service findAll dengan user Id dan JWT', async () => {

    const mockRequest = {
      user: {
        sub: 'user-uuid-123'
      }
    }

    mockDatatest.findAll.mockResolvedValue([])
    await controller.findAll(mockRequest as any)

    expect(accService.findAll).toHaveBeenCalledWith('user-uuid-123')
  });

  it('findOne() memanggil service findOne dengan userId dan JWT', async () => {
    const mockRequest = {
      user: {sub: 'user-uuid-123'}
    }

    mockDatatest.findOne.mockResolvedValue({ id: 'tx-1' });
    await controller.findOne('tx-1', mockRequest as any)

    expect(accService.findOne).toHaveBeenCalledWith('tx-1', 'user-uuid-123')
  });

  it('Update() memanggil service update dengan id, dto, dan userId dari JWT', async () => {
    const dtoTest = { name: 'Angga' }
    const mockRequest = {
      user: {
        sub: 'user-uuid-123'
      }
    }
    mockDatatest.update.mockResolvedValue({id: 'tx-1', ... dtoTest})
    await controller.update('tx-1', dtoTest, mockRequest as any)
    expect(accService.update).toHaveBeenCalledWith('tx-1', dtoTest, 'user-uuid-123')
  })

  it('Remove() memnaggil service delete dengan id dan userId dari jwt', async () => {
    const mockRequest = {
      user: {
        sub: 'user-uuid-123'
      }
    }
    mockDatatest.remove.mockResolvedValue({id: 'tx-1'})
    await controller.remove('tx-1', mockRequest as any)
    expect(accService.remove).toHaveBeenCalledWith('tx-1', 'user-uuid-123')
  })
});
