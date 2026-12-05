import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js'; // Import needed
import { JwtService } from '@nestjs/jwt'; // Import needed

describe('AuthController', () => {
  let controller: AuthController;
  // Variabel mock
  let mockPrisma: any;
  let mockJwt: any;
  let mockAuthService: any;

  beforeEach(async () => {
    // 1. Mock PrismaService
    mockPrisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
    // 2. Mock JwtService
    mockJwt = {
      signAsync: vi.fn(),
    };

    // 3. Mock AuthService
    mockAuthService = {
      register: vi.fn(),
      login: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      // 4. Sediakan SEMUA mock di sini
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should register a new user', async () => {
    const mockUser = {
      id: 'user-uuid-123',
      name: 'Kevin Langga',
      email: 'mail@gmail.com',
    };
    mockAuthService.register.mockResolvedValue(mockUser);

    const registerDto = {
      name: 'Kevin Langga',
      email: 'mail@gmail.com',
      password: '***',
    };

    const result = await controller.register(registerDto);
    expect(result).toEqual(mockUser);
  });

  it('should login a user', async () => {
    const mockToken = 'token-jwt-sang-aman';
    mockAuthService.login.mockResolvedValue(mockToken);

    const loginDto = {
      email: 'mail@gmail.com',
      password: '***',
    };

    const result = await controller.login(loginDto);
    expect(result).toEqual(mockToken);
  });
});


