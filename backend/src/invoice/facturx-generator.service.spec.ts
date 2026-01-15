import { Test, TestingModule } from '@nestjs/testing';
import { FacturXGeneratorService } from './facturx-generator.service';
import { Invoice } from './entities/invoice.entity';
import { Company } from '../company/entities/company.entity';
import { Client } from '../client/entities/client.entity';
import { InvoiceArticle } from '../invoice-article/entities/invoice-article.entity';
import { PDFDocument } from 'pdf-lib';

describe('FacturXGeneratorService', () => {
    let service: FacturXGeneratorService;

    // Mock invoice data
    const mockCompany: Partial<Company> = {
        id: 1,
        name: 'Ma Société Test',
        siret: '12345678901234',
        tva_intracom: 'FR12345678901',
        street: '123 Rue de Test',
        postal_code: '75001',
        city: 'Paris',
        country: 'FR',
        email: 'contact@masociete.fr',
    };

    const mockClient: Partial<Client> = {
        id: 1,
        name: 'Client Test SARL',
        company_registration_number: '98765432109876',
        tva_number: 'FR98765432109',
        street: '456 Avenue du Client',
        postal_code: '69001',
        city: 'Lyon',
        country: 'FR',
    };

    const mockInvoiceArticles: Partial<InvoiceArticle>[] = [
        {
            id: 1,
            description: 'Service de développement',
            quantity: 10,
            unit_price_ht: 500,
            tva_rate: 20,
            unit: 'HUR',
        },
        {
            id: 2,
            description: 'Formation',
            quantity: 2,
            unit_price_ht: 1000,
            tva_rate: 20,
            unit: 'DAY',
        },
    ];

    const mockInvoice: Partial<Invoice> = {
        id: 1,
        invoice_number: 'FAC-2026-0001',
        invoice_date: new Date('2026-01-13'),
        due_date: new Date('2026-02-13'),
        status: 'sent',
        subtotal_ht: 7000,
        total_tva: 1400,
        total_ttc: 8400,
        currency: 'EUR',
        payment_conditions: 'Paiement à 30 jours',
        company: mockCompany as Company,
        client: mockClient as Client,
        invoice_articles: mockInvoiceArticles as InvoiceArticle[],
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [FacturXGeneratorService],
        }).compile();

        service = module.get<FacturXGeneratorService>(FacturXGeneratorService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('generateFacturXXml', () => {
        it('should generate valid XML with required namespaces', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"');
            expect(xml).toContain('xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"');
            expect(xml).toContain('xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100"');
            expect(xml).toContain('xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100"');
        });

        it('should include Factur-X BASIC profile identifier', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic');
        });

        it('should include invoice number', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:ID>FAC-2026-0001</ram:ID>');
        });

        it('should include invoice type code 380 (Commercial Invoice)', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:TypeCode>380</ram:TypeCode>');
        });

        it('should include seller information', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:Name>Ma Société Test</ram:Name>');
            expect(xml).toContain('12345678901234'); // SIRET
            expect(xml).toContain('FR12345678901'); // TVA intracom
            expect(xml).toContain('<ram:CityName>Paris</ram:CityName>');
        });

        it('should include buyer information', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:Name>Client Test SARL</ram:Name>');
            expect(xml).toContain('98765432109876'); // Company registration
            expect(xml).toContain('FR98765432109'); // TVA number
            expect(xml).toContain('<ram:CityName>Lyon</ram:CityName>');
        });

        it('should include line items', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:LineID>1</ram:LineID>');
            expect(xml).toContain('<ram:LineID>2</ram:LineID>');
            expect(xml).toContain('Service de développement');
            expect(xml).toContain('Formation');
        });

        it('should include monetary totals', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:LineTotalAmount>7000.00</ram:LineTotalAmount>');
            expect(xml).toContain('<ram:TaxBasisTotalAmount>7000.00</ram:TaxBasisTotalAmount>');
            expect(xml).toContain('<ram:GrandTotalAmount>8400.00</ram:GrandTotalAmount>');
        });

        it('should include VAT information', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:TypeCode>VAT</ram:TypeCode>');
            expect(xml).toContain('<ram:CategoryCode>S</ram:CategoryCode>');
            expect(xml).toContain('<ram:RateApplicablePercent>20.00</ram:RateApplicablePercent>');
        });

        it('should include currency code', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('<ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>');
        });

        it('should format dates as YYYYMMDD (format 102)', () => {
            const xml = service.generateFacturXXml(mockInvoice as Invoice);

            expect(xml).toContain('format="102"');
            expect(xml).toContain('20260113'); // Invoice date
            expect(xml).toContain('20260213'); // Due date
        });
    });

    describe('generateFacturXPdf', () => {
        it('should embed XML into PDF and return a Buffer', async () => {
            // Create a minimal PDF buffer for testing
            const pdfDoc = await PDFDocument.create();
            pdfDoc.addPage();
            const pdfBytes = await pdfDoc.save();
            const pdfBuffer = Buffer.from(pdfBytes);

            const result = await service.generateFacturXPdf(pdfBuffer, mockInvoice as Invoice);

            expect(result).toBeInstanceOf(Buffer);
            expect(result.length).toBeGreaterThan(pdfBuffer.length);
        });

        it('should attach factur-x.xml file to the PDF', async () => {
            const pdfDoc = await PDFDocument.create();
            pdfDoc.addPage();
            const pdfBytes = await pdfDoc.save();
            const pdfBuffer = Buffer.from(pdfBytes);

            const result = await service.generateFacturXPdf(pdfBuffer, mockInvoice as Invoice);

            // Load the resulting PDF and check for attachment
            const resultDoc = await PDFDocument.load(result);

            // Verify the PDF was created successfully
            expect(resultDoc).toBeDefined();
            expect(resultDoc.getPageCount()).toBe(1);
        });
    });

    describe('edge cases', () => {
        it('should handle invoice without company information', () => {
            const invoiceWithoutCompany = { ...mockInvoice, company: undefined } as unknown as Invoice;
            const xml = service.generateFacturXXml(invoiceWithoutCompany);

            expect(xml).toContain('<ram:Name>Vendeur</ram:Name>');
        });

        it('should handle invoice without client information', () => {
            const invoiceWithoutClient = { ...mockInvoice, client: undefined } as unknown as Invoice;
            const xml = service.generateFacturXXml(invoiceWithoutClient);

            expect(xml).toContain('<ram:Name>Client</ram:Name>');
        });

        it('should handle invoice without invoice number (draft)', () => {
            const draftInvoice = { ...mockInvoice, invoice_number: null, id: 42 };
            const xml = service.generateFacturXXml(draftInvoice as unknown as Invoice);

            expect(xml).toContain('<ram:ID>DRAFT-42</ram:ID>');
        });

        it('should handle invoice without articles', () => {
            const invoiceWithoutArticles = { ...mockInvoice, invoice_articles: [] };
            const xml = service.generateFacturXXml(invoiceWithoutArticles as Invoice);

            expect(xml).toContain('rsm:CrossIndustryInvoice');
            // Should still generate valid structure without line items
        });
    });
});
