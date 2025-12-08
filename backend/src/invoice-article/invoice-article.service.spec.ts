import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceArticleService } from './invoice-article.service';

describe('InvoiceArticleService', () => {
  let service: InvoiceArticleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InvoiceArticleService],
    }).compile();

    service = module.get<InvoiceArticleService>(InvoiceArticleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
