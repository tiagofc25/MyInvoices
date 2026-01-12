import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { Invoice } from './entities/invoice.entity';

@Injectable()
export class PdfGeneratorService {
  /**
   * Génère un PDF pour une facture et retourne un Buffer
   */
  async generateInvoicePdf(invoice: Invoice): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ 
        margin: 50, 
        size: 'A4',
        bufferPages: true 
      });
      
      const chunks: Buffer[] = [];
      
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Couleur principale
      const primaryColor = '#10b981';
      const textColor = '#333333';
      const lightGray = '#666666';

      // En-tête
      this.drawHeader(doc, invoice, primaryColor, textColor, lightGray);
      
      // Section client
      this.drawClientSection(doc, invoice, textColor, lightGray);
      
      // Tableau des articles
      this.drawItemsTable(doc, invoice, primaryColor, textColor);
      
      // Totaux
      this.drawTotals(doc, invoice, primaryColor, textColor);
      
      // Notes et conditions
      this.drawFooter(doc, invoice, textColor, lightGray);

      doc.end();
    });
  }

  private drawHeader(doc: PDFKit.PDFDocument, invoice: Invoice, primaryColor: string, textColor: string, lightGray: string): void {
    const pageWidth = doc.page.width - 100;
    
    // Logo / Nom de la société
    doc.fontSize(20)
       .fillColor(primaryColor)
       .text(invoice.company?.name || 'Ma Société', 50, 50);
    
    // Adresse de la société
    doc.fontSize(10)
       .fillColor(lightGray)
       .text(invoice.company?.street || '', 50, 75)
       .text(`${invoice.company?.postal_code || ''} ${invoice.company?.city || ''}, ${invoice.company?.country || 'France'}`, 50, 88);
    
    if (invoice.company?.email) {
      doc.text(`Email: ${invoice.company.email}`, 50, 101);
    }
    if (invoice.company?.tva_intracom) {
      doc.text(`TVA: ${invoice.company.tva_intracom}`, 50, 114);
    }

    // Titre FACTURE à droite
    doc.fontSize(28)
       .fillColor(textColor)
       .text('FACTURE', pageWidth - 100, 50, { align: 'right', width: 150 });
    
    // Numéro et dates
    doc.fontSize(10)
       .fillColor(lightGray)
       .text(`N° ${invoice.invoice_number || 'BROUILLON'}`, pageWidth - 100, 85, { align: 'right', width: 150 })
       .text(`Date: ${this.formatDate(invoice.invoice_date)}`, pageWidth - 100, 100, { align: 'right', width: 150 });
    
    if (invoice.due_date) {
      doc.text(`Échéance: ${this.formatDate(invoice.due_date)}`, pageWidth - 100, 115, { align: 'right', width: 150 });
    }

    // Ligne de séparation
    doc.moveTo(50, 145)
       .lineTo(pageWidth + 50, 145)
       .strokeColor(primaryColor)
       .lineWidth(2)
       .stroke();
  }

  private drawClientSection(doc: PDFKit.PDFDocument, invoice: Invoice, textColor: string, lightGray: string): void {
    const startY = 165;
    
    // Encadré pour le client
    doc.rect(50, startY, 250, 80)
       .fillColor('#f8f9fa')
       .fill();
    
    doc.fontSize(9)
       .fillColor(lightGray)
       .text('FACTURÉ À:', 60, startY + 10);
    
    doc.fontSize(12)
       .fillColor(textColor)
       .text(invoice.client?.name || 'Client', 60, startY + 25, { width: 230 });
    
    doc.fontSize(10)
       .fillColor(lightGray);
    
    if (invoice.client?.street) {
      doc.text(invoice.client.street, 60, startY + 42);
    }
    doc.text(`${invoice.client?.postal_code || ''} ${invoice.client?.city || ''}`, 60, startY + 55);
    
    if (invoice.client?.tva_number) {
      doc.text(`TVA: ${invoice.client.tva_number}`, 60, startY + 68);
    }
  }

  private drawItemsTable(doc: PDFKit.PDFDocument, invoice: Invoice, primaryColor: string, textColor: string): void {
    const tableTop = 270;
    const tableLeft = 50;
    const pageWidth = doc.page.width - 100;
    
    // Colonnes
    const columns = {
      description: { x: tableLeft, width: 200 },
      quantity: { x: tableLeft + 200, width: 60 },
      unitPrice: { x: tableLeft + 260, width: 80 },
      tva: { x: tableLeft + 340, width: 50 },
      total: { x: tableLeft + 390, width: 105 }
    };

    // En-tête du tableau
    doc.rect(tableLeft, tableTop, pageWidth, 25)
       .fillColor('#f1f5f9')
       .fill();
    
    doc.fontSize(9)
       .fillColor('#666666');
    
    doc.text('DESCRIPTION', columns.description.x + 10, tableTop + 8);
    doc.text('QTÉ', columns.quantity.x, tableTop + 8, { width: columns.quantity.width, align: 'center' });
    doc.text('PRIX U. HT', columns.unitPrice.x, tableTop + 8, { width: columns.unitPrice.width, align: 'right' });
    doc.text('TVA', columns.tva.x, tableTop + 8, { width: columns.tva.width, align: 'center' });
    doc.text('TOTAL HT', columns.total.x, tableTop + 8, { width: columns.total.width, align: 'right' });

    // Ligne sous l'en-tête
    doc.moveTo(tableLeft, tableTop + 25)
       .lineTo(tableLeft + pageWidth, tableTop + 25)
       .strokeColor('#e2e8f0')
       .lineWidth(1)
       .stroke();

    // Lignes du tableau
    const items = invoice.invoice_articles || [];
    let currentY = tableTop + 35;
    
    for (const item of items) {
      const quantity = parseFloat(item.quantity?.toString() || '0');
      const unitPrice = parseFloat(item.unit_price_ht?.toString() || '0');
      const totalHT = quantity * unitPrice;
      
      doc.fontSize(10)
         .fillColor(textColor);
      
      doc.text(item.description || '', columns.description.x + 10, currentY, { width: columns.description.width - 20 });
      doc.text(quantity.toString(), columns.quantity.x, currentY, { width: columns.quantity.width, align: 'center' });
      doc.text(`${unitPrice.toFixed(2)} €`, columns.unitPrice.x, currentY, { width: columns.unitPrice.width, align: 'right' });
      doc.text(`${item.tva_rate}%`, columns.tva.x, currentY, { width: columns.tva.width, align: 'center' });
      doc.text(`${totalHT.toFixed(2)} €`, columns.total.x, currentY, { width: columns.total.width, align: 'right' });
      
      // Ligne de séparation
      currentY += 25;
      doc.moveTo(tableLeft, currentY - 5)
         .lineTo(tableLeft + pageWidth, currentY - 5)
         .strokeColor('#f1f5f9')
         .lineWidth(0.5)
         .stroke();
    }

    // Stocker la position Y finale pour les totaux
    (doc as any).tableEndY = currentY + 10;
  }

  private drawTotals(doc: PDFKit.PDFDocument, invoice: Invoice, primaryColor: string, textColor: string): void {
    const startY = (doc as any).tableEndY || 450;
    const rightX = doc.page.width - 200;
    
    const subtotalHT = parseFloat(invoice.subtotal_ht?.toString() || '0');
    const totalTVA = parseFloat(invoice.total_tva?.toString() || '0');
    const totalTTC = parseFloat(invoice.total_ttc?.toString() || '0');

    // Total HT
    doc.fontSize(10)
       .fillColor('#666666')
       .text('Total HT', rightX, startY);
    doc.fontSize(11)
       .fillColor(textColor)
       .text(`${subtotalHT.toFixed(2)} €`, rightX + 80, startY, { width: 70, align: 'right' });

    // TVA
    doc.fontSize(10)
       .fillColor('#666666')
       .text('TVA', rightX, startY + 20);
    doc.fontSize(11)
       .fillColor(textColor)
       .text(`${totalTVA.toFixed(2)} €`, rightX + 80, startY + 20, { width: 70, align: 'right' });

    // Ligne de séparation
    doc.moveTo(rightX, startY + 42)
       .lineTo(rightX + 150, startY + 42)
       .strokeColor('#e2e8f0')
       .lineWidth(1)
       .stroke();

    // Total TTC
    doc.fontSize(12)
       .fillColor(primaryColor)
       .text('Total TTC', rightX, startY + 50);
    doc.fontSize(14)
       .fillColor(primaryColor)
       .text(`${totalTTC.toFixed(2)} €`, rightX + 80, startY + 50, { width: 70, align: 'right' });

    // Stocker la position Y finale
    (doc as any).totalsEndY = startY + 80;
  }

  private drawFooter(doc: PDFKit.PDFDocument, invoice: Invoice, textColor: string, lightGray: string): void {
    const startY = (doc as any).totalsEndY || 530;
    let currentY = startY + 30;

    // Conditions de paiement
    if (invoice.payment_conditions) {
      doc.fontSize(11)
         .fillColor(textColor)
         .text('Conditions de paiement', 50, currentY);
      
      doc.fontSize(10)
         .fillColor(lightGray)
         .text(invoice.payment_conditions, 50, currentY + 15, { width: doc.page.width - 100 });
      
      currentY += 50;
    }

    // Notes
    if (invoice.notes) {
      doc.fontSize(11)
         .fillColor(textColor)
         .text('Notes', 50, currentY);
      
      doc.fontSize(10)
         .fillColor(lightGray)
         .text(invoice.notes, 50, currentY + 15, { width: doc.page.width - 100 });
    }

    // Pied de page en bas de la page
    const footerY = doc.page.height - 50;
    doc.fontSize(8)
       .fillColor('#999999')
       .text(`Facture générée le ${this.formatDate(new Date())}`, 50, footerY, { 
         align: 'center', 
         width: doc.page.width - 100 
       });
  }

  private formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
