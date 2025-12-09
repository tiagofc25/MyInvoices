import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findById: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn().mockResolvedValue('fake-jwt'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
  });

  it('Should be defined', () => {
    expect(service).toBeDefined();
  });

  it('Should return a new User', async () => {
    const fakeUser = {
      id: 1,
      company_id: 1,
      email: 'test@gmail.com',
      is_active: true,
      userrole_id: null,
      created_at: new Date(),
      updated_at: new Date(),
    };

    (usersService.create as jest.Mock).mockResolvedValue(fakeUser);

    const result = await service.signUp({
      email: 'test@gmail.com',
      password: 'Test1234!',
    });

    expect(result).toEqual(fakeUser);
    expect(usersService.create).toHaveBeenCalledTimes(1);
  });

  it('Should return undefined', async () => {
    const result = await service.signUp({
      email: 'test@gmail.com',
      password: 'Test1234',
    });

    expect(result).toEqual(undefined);
  });
});
