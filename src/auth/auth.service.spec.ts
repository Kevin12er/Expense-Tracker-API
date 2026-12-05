import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let mockPrisma: any;
  let mockJwt: any;

  const mockRegister = {
    name: 'Kevin Langga',
    email: 'mail@gmail.com',
    password: '12345678',
  };

  const mockUserResponse = {
    id: 'user-uuid-123',
    name: 'Kevin Langga',
    email: 'mail@gmail.com',
    password: '12345678',
  };

  beforeEach(async () => {
    mockPrisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
    mockJwt = {
      signAsync: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should register a new user', async () => {
    // 1. Mocking: Email belum terdaftar
    mockPrisma.user.findUnique.mockResolvedValue(null);
    // 2. Mocking: Create user berhasil
    mockPrisma.user.create.mockResolvedValue(mockUserResponse);

    const result = await service.register(mockRegister);

    expect(result).toEqual(mockUserResponse);
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: mockRegister.email },
    });
    expect(mockPrisma.user.create).toHaveBeenCalled();
  });

  it('should throw ConflictException if email already exists', async () => {
    // 1. Pura-pura email sudah ada di database
    mockPrisma.user.findUnique.mockResolvedValue(mockUserResponse);

    // 2. Ekspektasi: panggil register akan gagal dan melempar ConflictException
    await expect(service.register(mockRegister)).rejects.toThrow(ConflictException);
  });


});
