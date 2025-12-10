import { Test, TestingModule } from '@nestjs/testing';
import { InfoService } from './info.service';

describe('InfoService (integration)', () => {
  let infoService: InfoService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InfoService],
    }).compile();

    infoService = module.get<InfoService>(InfoService);
  });

  it('should be defined', () => {
    expect(infoService).toBeDefined();
  });

  it('getInfo should return correct string', () => {
    const result = infoService.getInfo();
    expect(result).toBe('Hello from NestJS double binkls!');
  });
});
