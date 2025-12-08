import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceSequenceController } from './invoice-sequence.controller';
import { InvoiceSequenceService } from './invoice-sequence.service';

describe('InvoiceSequenceController', () => {
  let controller: InvoiceSequenceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InvoiceSequenceController],
      providers: [InvoiceSequenceService],
    }).compile();

    controller = module.get<InvoiceSequenceController>(InvoiceSequenceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
