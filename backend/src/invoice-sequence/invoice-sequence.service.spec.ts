import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceSequenceService } from './invoice-sequence.service';

describe('InvoiceSequenceService', () => {
  let service: InvoiceSequenceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InvoiceSequenceService],
    }).compile();

    service = module.get<InvoiceSequenceService>(InvoiceSequenceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
