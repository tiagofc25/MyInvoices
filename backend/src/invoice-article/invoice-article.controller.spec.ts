import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceArticleController } from './invoice-article.controller';
import { InvoiceArticleService } from './invoice-article.service';

describe('InvoiceArticleController', () => {
  let controller: InvoiceArticleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InvoiceArticleController],
      providers: [InvoiceArticleService],
    }).compile();

    controller = module.get<InvoiceArticleController>(InvoiceArticleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
