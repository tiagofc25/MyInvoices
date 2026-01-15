import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceController } from './invoice.controller';
import { InvoiceService } from './invoice.service';
import { PdfGeneratorService } from './pdf-generator.service';
import { FacturXGeneratorService } from './facturx-generator.service';

describe('InvoiceController', () => {
  let controller: InvoiceController;

  const mockInvoiceService = {
    getAllInvoices: jest.fn(),
    getInvoiceById: jest.fn(),
    getInvoicesByCompanyId: jest.fn(),
    createInvoice: jest.fn(),
    updateInvoice: jest.fn(),
    deleteInvoice: jest.fn(),
    validateInvoice: jest.fn(),
    getInvoiceStatsByCompanyId: jest.fn(),
  };

  const mockPdfGeneratorService = {
    generateInvoicePdf: jest.fn(),
  };

  const mockFacturXGeneratorService = {
    generateFacturXPdf: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InvoiceController],
      providers: [
        {
          provide: InvoiceService,
          useValue: mockInvoiceService,
        },
        {
          provide: PdfGeneratorService,
          useValue: mockPdfGeneratorService,
        },
        {
          provide: FacturXGeneratorService,
          useValue: mockFacturXGeneratorService,
        },
      ],
    }).compile();

    controller = module.get<InvoiceController>(InvoiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
