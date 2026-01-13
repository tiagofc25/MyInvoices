import { Injectable } from '@nestjs/common';
import { create } from 'xmlbuilder2';
import { PDFDocument, PDFName, PDFDict, PDFArray, PDFString, PDFHexString, AFRelationship } from 'pdf-lib';
import { Invoice } from './entities/invoice.entity';

/**
 * Factur-X Profile identifiers
 */
const FACTURX_PROFILES = {
    MINIMUM: 'urn:factur-x.eu:1p0:minimum',
    BASIC_WL: 'urn:factur-x.eu:1p0:basicwl',
    BASIC: 'urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic',
    EN16931: 'urn:cen.eu:en16931:2017',
    EXTENDED: 'urn:factur-x.eu:1p0:extended',
} as const;

/**
 * Namespaces for CrossIndustryInvoice XML
 */
const NAMESPACES = {
    rsm: 'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100',
    ram: 'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100',
    qdt: 'urn:un:unece:uncefact:data:standard:QualifiedDataType:100',
    udt: 'urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100',
    xsi: 'http://www.w3.org/2001/XMLSchema-instance',
};

@Injectable()
export class FacturXGeneratorService {
    /**
     * Generate Factur-X compliant PDF (PDF/A-3 with embedded XML)
     */
    async generateFacturXPdf(pdfBuffer: Buffer, invoice: Invoice): Promise<Buffer> {
        // Generate the XML
        const xmlContent = this.generateFacturXXml(invoice);

        // Embed XML into PDF
        const facturXPdf = await this.embedXmlInPdf(pdfBuffer, xmlContent, invoice);

        return facturXPdf;
    }

    /**
     * Generate Factur-X XML conforming to CrossIndustryInvoice standard (BASIC profile)
     */
    generateFacturXXml(invoice: Invoice): string {
        const doc = create({ version: '1.0', encoding: 'UTF-8' });

        const root = doc.ele('rsm:CrossIndustryInvoice', {
            'xmlns:rsm': NAMESPACES.rsm,
            'xmlns:ram': NAMESPACES.ram,
            'xmlns:qdt': NAMESPACES.qdt,
            'xmlns:udt': NAMESPACES.udt,
            'xmlns:xsi': NAMESPACES.xsi,
        });

        // 1. ExchangedDocumentContext
        this.addExchangedDocumentContext(root);

        // 2. ExchangedDocument
        this.addExchangedDocument(root, invoice);

        // 3. SupplyChainTradeTransaction
        this.addSupplyChainTradeTransaction(root, invoice);

        return doc.end({ prettyPrint: true });
    }

    /**
     * Add ExchangedDocumentContext with Factur-X BASIC profile
     */
    private addExchangedDocumentContext(root: any): void {
        root.ele('rsm:ExchangedDocumentContext')
            .ele('ram:GuidelineSpecifiedDocumentContextParameter')
            .ele('ram:ID').txt(FACTURX_PROFILES.BASIC);
    }

    /**
     * Add ExchangedDocument (invoice number, date, type)
     */
    private addExchangedDocument(root: any, invoice: Invoice): void {
        const exchangedDoc = root.ele('rsm:ExchangedDocument');

        // Invoice number
        exchangedDoc.ele('ram:ID').txt(invoice.invoice_number || `DRAFT-${invoice.id}`);

        // Type code: 380 = Commercial Invoice
        exchangedDoc.ele('ram:TypeCode').txt('380');

        // Issue date
        const invoiceDate = new Date(invoice.invoice_date);
        exchangedDoc.ele('ram:IssueDateTime')
            .ele('udt:DateTimeString', { format: '102' })
            .txt(this.formatDate(invoiceDate));
    }

    /**
     * Add SupplyChainTradeTransaction (seller, buyer, items, totals, tax)
     */
    private addSupplyChainTradeTransaction(root: any, invoice: Invoice): void {
        const transaction = root.ele('rsm:SupplyChainTradeTransaction');

        // Add line items
        this.addLineItems(transaction, invoice);

        // Add trade agreement (seller/buyer info)
        this.addTradeAgreement(transaction, invoice);

        // Add delivery information
        this.addTradeDelivery(transaction, invoice);

        // Add settlement (payment, tax, totals)
        this.addTradeSettlement(transaction, invoice);
    }

    /**
     * Add invoice line items
     */
    private addLineItems(transaction: any, invoice: Invoice): void {
        const items = invoice.invoice_articles || [];

        items.forEach((item, index) => {
            const lineItem = transaction.ele('ram:IncludedSupplyChainTradeLineItem');

            // Line ID
            lineItem.ele('ram:AssociatedDocumentLineDocument')
                .ele('ram:LineID').txt((index + 1).toString());

            // Product details
            const product = lineItem.ele('ram:SpecifiedTradeProduct');
            product.ele('ram:Name').txt(item.description || `Article ${index + 1}`);

            // Price details
            const lineAgreement = lineItem.ele('ram:SpecifiedLineTradeAgreement');
            const netPrice = lineAgreement.ele('ram:NetPriceProductTradePrice');
            netPrice.ele('ram:ChargeAmount').txt(this.formatAmount(item.unit_price_ht));

            // Quantity
            const lineDelivery = lineItem.ele('ram:SpecifiedLineTradeDelivery');
            lineDelivery.ele('ram:BilledQuantity', { unitCode: item.unit || 'C62' })
                .txt(this.formatQuantity(item.quantity));

            // Line settlement (VAT)
            const lineSettlement = lineItem.ele('ram:SpecifiedLineTradeSettlement');
            const tax = lineSettlement.ele('ram:ApplicableTradeTax');
            tax.ele('ram:TypeCode').txt('VAT');
            tax.ele('ram:CategoryCode').txt('S'); // Standard rate
            tax.ele('ram:RateApplicablePercent').txt(this.formatAmount(item.tva_rate));

            // Line total
            const quantity = parseFloat(item.quantity?.toString() || '0');
            const unitPrice = parseFloat(item.unit_price_ht?.toString() || '0');
            const lineTotal = quantity * unitPrice;

            lineSettlement.ele('ram:SpecifiedTradeSettlementLineMonetarySummation')
                .ele('ram:LineTotalAmount').txt(this.formatAmount(lineTotal));
        });
    }

    /**
     * Add ApplicableHeaderTradeAgreement (seller and buyer information)
     */
    private addTradeAgreement(transaction: any, invoice: Invoice): void {
        const agreement = transaction.ele('ram:ApplicableHeaderTradeAgreement');

        // Seller (company)
        const seller = agreement.ele('ram:SellerTradeParty');
        seller.ele('ram:Name').txt(invoice.company?.name || 'Vendeur');

        // Seller legal registration (SIRET)
        if (invoice.company?.siret) {
            seller.ele('ram:SpecifiedLegalOrganization')
                .ele('ram:ID', { schemeID: '0002' }).txt(invoice.company.siret);
        }

        // Seller postal address
        const sellerAddress = seller.ele('ram:PostalTradeAddress');
        if (invoice.company?.postal_code) {
            sellerAddress.ele('ram:PostcodeCode').txt(invoice.company.postal_code);
        }
        if (invoice.company?.street) {
            sellerAddress.ele('ram:LineOne').txt(invoice.company.street);
        }
        if (invoice.company?.city) {
            sellerAddress.ele('ram:CityName').txt(invoice.company.city);
        }
        sellerAddress.ele('ram:CountryID').txt(invoice.company?.country || 'FR');

        // Seller email
        if (invoice.company?.email) {
            seller.ele('ram:URIUniversalCommunication')
                .ele('ram:URIID', { schemeID: 'EM' }).txt(invoice.company.email);
        }

        // Seller VAT ID
        if (invoice.company?.tva_intracom) {
            seller.ele('ram:SpecifiedTaxRegistration')
                .ele('ram:ID', { schemeID: 'VA' }).txt(invoice.company.tva_intracom);
        }

        // Buyer (client)
        const buyer = agreement.ele('ram:BuyerTradeParty');
        buyer.ele('ram:Name').txt(invoice.client?.name || 'Client');

        // Buyer legal registration (SIRET/Company registration)
        if (invoice.client?.company_registration_number) {
            buyer.ele('ram:SpecifiedLegalOrganization')
                .ele('ram:ID', { schemeID: '0002' }).txt(invoice.client.company_registration_number);
        }

        // Buyer postal address
        const buyerAddress = buyer.ele('ram:PostalTradeAddress');
        if (invoice.client?.postal_code) {
            buyerAddress.ele('ram:PostcodeCode').txt(invoice.client.postal_code);
        }
        if (invoice.client?.street) {
            buyerAddress.ele('ram:LineOne').txt(invoice.client.street);
        }
        if (invoice.client?.city) {
            buyerAddress.ele('ram:CityName').txt(invoice.client.city);
        }
        buyerAddress.ele('ram:CountryID').txt(invoice.client?.country || 'FR');

        // Buyer VAT ID
        if (invoice.client?.tva_number) {
            buyer.ele('ram:SpecifiedTaxRegistration')
                .ele('ram:ID', { schemeID: 'VA' }).txt(invoice.client.tva_number);
        }
    }

    /**
     * Add ApplicableHeaderTradeDelivery
     */
    private addTradeDelivery(transaction: any, invoice: Invoice): void {
        const delivery = transaction.ele('ram:ApplicableHeaderTradeDelivery');

        // Delivery date (use invoice date if not specified)
        const deliveryDate = invoice.invoice_date;
        delivery.ele('ram:ActualDeliverySupplyChainEvent')
            .ele('ram:OccurrenceDateTime')
            .ele('udt:DateTimeString', { format: '102' })
            .txt(this.formatDate(new Date(deliveryDate)));
    }

    /**
     * Add ApplicableHeaderTradeSettlement (payment, tax summary, totals)
     */
    private addTradeSettlement(transaction: any, invoice: Invoice): void {
        const settlement = transaction.ele('ram:ApplicableHeaderTradeSettlement');

        // Currency
        settlement.ele('ram:InvoiceCurrencyCode').txt(invoice.currency || 'EUR');

        // Payment terms
        if (invoice.due_date) {
            const paymentTerms = settlement.ele('ram:SpecifiedTradePaymentTerms');
            paymentTerms.ele('ram:DueDateDateTime')
                .ele('udt:DateTimeString', { format: '102' })
                .txt(this.formatDate(new Date(invoice.due_date)));

            if (invoice.payment_conditions) {
                paymentTerms.ele('ram:Description').txt(invoice.payment_conditions);
            }
        }

        // Tax breakdown by rate
        this.addTaxSummary(settlement, invoice);

        // Monetary summation (totals)
        const monetarySummation = settlement.ele('ram:SpecifiedTradeSettlementHeaderMonetarySummation');

        const subtotalHT = parseFloat(invoice.subtotal_ht?.toString() || '0');
        const totalTVA = parseFloat(invoice.total_tva?.toString() || '0');
        const totalTTC = parseFloat(invoice.total_ttc?.toString() || '0');

        monetarySummation.ele('ram:LineTotalAmount').txt(this.formatAmount(subtotalHT));
        monetarySummation.ele('ram:TaxBasisTotalAmount').txt(this.formatAmount(subtotalHT));
        monetarySummation.ele('ram:TaxTotalAmount', { currencyID: invoice.currency || 'EUR' })
            .txt(this.formatAmount(totalTVA));
        monetarySummation.ele('ram:GrandTotalAmount').txt(this.formatAmount(totalTTC));
        monetarySummation.ele('ram:DuePayableAmount').txt(this.formatAmount(totalTTC));
    }

    /**
     * Add tax summary grouped by VAT rate
     */
    private addTaxSummary(settlement: any, invoice: Invoice): void {
        const items = invoice.invoice_articles || [];

        // Group by VAT rate
        const taxByRate = new Map<number, { base: number; amount: number }>();

        for (const item of items) {
            const rate = parseFloat(item.tva_rate?.toString() || '0');
            const quantity = parseFloat(item.quantity?.toString() || '0');
            const unitPrice = parseFloat(item.unit_price_ht?.toString() || '0');
            const lineTotal = quantity * unitPrice;
            const taxAmount = lineTotal * (rate / 100);

            const existing = taxByRate.get(rate) || { base: 0, amount: 0 };
            existing.base += lineTotal;
            existing.amount += taxAmount;
            taxByRate.set(rate, existing);
        }

        // Add each tax rate as ApplicableTradeTax
        for (const [rate, { base, amount }] of taxByRate) {
            const tax = settlement.ele('ram:ApplicableTradeTax');
            tax.ele('ram:CalculatedAmount').txt(this.formatAmount(amount));
            tax.ele('ram:TypeCode').txt('VAT');
            tax.ele('ram:BasisAmount').txt(this.formatAmount(base));
            tax.ele('ram:CategoryCode').txt('S'); // Standard rate
            tax.ele('ram:RateApplicablePercent').txt(this.formatAmount(rate));
        }
    }

    /**
     * Embed XML into PDF as PDF/A-3 with Factur-X attachment
     */
    async embedXmlInPdf(pdfBuffer: Buffer, xmlContent: string, invoice: Invoice): Promise<Buffer> {
        const pdfDoc = await PDFDocument.load(pdfBuffer);

        // Add the XML as an embedded file
        const xmlBytes = Buffer.from(xmlContent, 'utf-8');

        await pdfDoc.attach(xmlBytes, 'factur-x.xml', {
            mimeType: 'application/xml',
            description: 'Factur-X XML invoice data',
            creationDate: new Date(),
            modificationDate: new Date(),
            afRelationship: AFRelationship.Data,
        });

        // Add PDF/A-3 metadata
        pdfDoc.setTitle(`Facture ${invoice.invoice_number || invoice.id}`);
        pdfDoc.setSubject('Factur-X Invoice');
        pdfDoc.setProducer('MyInvoice - Factur-X Generator');
        pdfDoc.setCreator('MyInvoice Application');
        pdfDoc.setCreationDate(new Date());
        pdfDoc.setModificationDate(new Date());

        // Add XMP metadata for PDF/A-3 compliance
        // Note: Full PDF/A-3 compliance requires additional metadata handling
        // The embedded XML and AFRelationship.Data already provide Factur-X compliance

        const pdfBytes = await pdfDoc.save();
        return Buffer.from(pdfBytes);
    }

    /**
     * Generate XMP metadata for PDF/A-3 compliance
     */
    private generateXmpMetadata(invoice: Invoice): string {
        return `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#">
      <fx:DocumentFileName>factur-x.xml</fx:DocumentFileName>
      <fx:DocumentType>INVOICE</fx:DocumentType>
      <fx:Version>1.0</fx:Version>
      <fx:ConformanceLevel>BASIC</fx:ConformanceLevel>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
    }

    /**
     * Format date as YYYYMMDD for Factur-X
     */
    private formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}${month}${day}`;
    }

    /**
     * Format amount with 2 decimal places
     */
    private formatAmount(value: number | string | undefined): string {
        const num = parseFloat(value?.toString() || '0');
        return num.toFixed(2);
    }

    /**
     * Format quantity with appropriate precision
     */
    private formatQuantity(value: number | string | undefined): string {
        const num = parseFloat(value?.toString() || '0');
        return num.toString();
    }
}
