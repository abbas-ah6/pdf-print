import PDFDocument from 'pdfkit';
import fs from 'fs';

/**
 * Generate a single-page invoice PDF with automatic image scaling
 */
export function generateInvoicePdf(invoiceData, invoiceImageBuffer, options = {}) {
    return new Promise((resolve, reject) => {
        try {
            const pageWidth = options.pageWidth || 595;
            const pageHeight = options.pageHeight || 842;
            const margin = options.margin || 40;

            const doc = new PDFDocument({
                size: [pageWidth, pageHeight],
                margin: 0,
            });

            const chunks = [];
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', (err) => reject(err));

            // Header
            doc
                .font('Helvetica-Bold')
                .fontSize(20)
                .text('INVOICE', margin, margin, {
                    width: pageWidth - (margin * 2),
                    align: 'center'
                });

            let yPosition = margin + 35;

            const leftColumn = margin;
            const rightColumn = pageWidth / 2;

            // Invoice metadata
            doc.fontSize(10).font('Helvetica');

            if (invoiceData.invoiceNumber) {
                doc
                    .font('Helvetica-Bold')
                    .text('Invoice #:', leftColumn, yPosition, { continued: true })
                    .font('Helvetica')
                    .text(` ${invoiceData.invoiceNumber}`);
            }

            if (invoiceData.date) {
                doc
                    .font('Helvetica-Bold')
                    .text('Date:', rightColumn, yPosition, { continued: true })
                    .font('Helvetica')
                    .text(` ${invoiceData.date}`);
            }

            yPosition += 15;

            if (invoiceData.customerName) {
                doc
                    .font('Helvetica-Bold')
                    .text('Customer:', leftColumn, yPosition, { continued: true })
                    .font('Helvetica')
                    .text(` ${invoiceData.customerName}`);
            }

            if (invoiceData.amount) {
                doc
                    .font('Helvetica-Bold')
                    .text('Amount:', rightColumn, yPosition, { continued: true })
                    .font('Helvetica')
                    .text(` $${invoiceData.amount}`);
            }

            yPosition += 25;

            // Calculate available space for image
            const availableWidth = pageWidth - (margin * 2);
            const availableHeight = pageHeight - yPosition - margin;

            // Add image with automatic scaling
            doc.image(invoiceImageBuffer, margin, yPosition, {
                fit: [availableWidth, availableHeight],
                align: 'center',
                valign: 'top',
            });

            doc.end();

        } catch (err) {
            reject(err instanceof Error ? err : new Error(String(err)));
        }
    });
}