import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller.js';
import { CategoriesService } from './categories.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let catService: CategoriesService;

  const mockDatatest = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: mockDatatest,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<CategoriesController>(CategoriesController);
    catService = module.get<CategoriesService>(CategoriesService);
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create() memanggil service create dengan userId dan JWT', async () => {
    const mockdata: CreateCategoryDto = {
      name: 'Makanan',
    };

    const mockRequest = {
      user: {
        sub: 'user-uuid-123',
      },
    };
    mockDatatest.create.mockResolvedValue({ id: 'tx-1', ...mockdata });
    const result = await controller.create(mockdata, mockRequest);
    expect(catService.create).toHaveBeenCalledWith(mockdata, 'user-uuid-123');
    expect(result).toHaveProperty('id', 'tx-1');
  });

  //FindAll method
  it('method findAll() memanggil service findAll dengan user id dan JWT', async () => {
    const mockRequest = {
      user: {
        sub: 'user-uuid-123',
      },
    };

    mockDatatest.findAll.mockResolvedValue([]);
    await controller.findAll(mockRequest as any);
    expect(catService.findAll).toHaveBeenCalledWith('user-uuid-123');
  });

  //findOne Method
  it('method findOne() memanggil service findOne dengan id dan userId dan JWT', async () => {
    const mockRequest = { user: { sub: 'user-uuid-123' } };

    mockDatatest.findOne.mockResolvedValue({ id: 'tx-1' });
    await controller.findOne('tx-1', mockRequest as any);

    expect(catService.findOne).toHaveBeenCalledWith('tx-1', 'user-uuid-123');
  });
});
