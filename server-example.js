import express from 'express';
import multer from 'multer';
import { generateInvoicePdf } from './invoice-generator.js';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Serve a simple HTML form for testing
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice PDF Generator</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          max-width: 600px; 
          margin: 50px auto; 
          padding: 20px;
        }
        h1 { color: #333; }
        form { 
          background: #f5f5f5; 
          padding: 20px; 
          border-radius: 8px; 
        }
        label { 
          display: block; 
          margin-top: 15px; 
          font-weight: bold; 
        }
        input, button { 
          width: 100%; 
          padding: 10px; 
          margin-top: 5px; 
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        button { 
          background: #0066cc; 
          color: white; 
          border: none; 
          cursor: pointer;
          margin-top: 20px;
        }
        button:hover { background: #0052a3; }
        .file-input { padding: 8px; }
      </style>
    </head>
    <body>
      <h1>📄 Invoice PDF Generator</h1>
      <form action="/generate-invoice" method="POST" enctype="multipart/form-data">
        <label>Invoice Number:</label>
        <input type="text" name="invoiceNumber" value="INV-2026-001" required>
        
        <label>Date:</label>
        <input type="date" name="date" value="2026-02-03" required>
        
        <label>Customer Name:</label>
        <input type="text" name="customerName" value="John Doe" required>
        
        <label>Amount:</label>
        <input type="text" name="amount" value="2,500.00" required>
        
        <label>Invoice Image:</label>
        <input type="file" name="invoiceImage" accept="image/*,.pdf" class="file-input" required>
        
        <button type="submit">Generate PDF</button>
      </form>
      
      <h2>Or test with cURL:</h2>
      <pre style="background: #f0f0f0; padding: 15px; border-radius: 4px; overflow-x: auto;">
curl -X POST http://localhost:3000/api/generate-invoice \\
  -H "Content-Type: application/json" \\
  -d '{
    "invoiceNumber": "INV-2026-001",
    "date": "2026-02-03",
    "customerName": "John Doe",
    "amount": "2,500.00",
    "imagePath": "test-image.png"
  }' \\
  --output invoice.pdf
      </pre>
    </body>
    </html>
  `);
});

// Form-based endpoint (with file upload)
app.post('/generate-invoice', upload.single('invoiceImage'), async (req, res) => {
    try {
        const invoiceData = {
            invoiceNumber: req.body.invoiceNumber,
            date: req.body.date,
            customerName: req.body.customerName,
            amount: req.body.amount
        };

        // Read the uploaded image
        const imageBuffer = fs.readFileSync(req.file.path);

        // Generate PDF
        const pdfBuffer = await generateInvoicePdf(invoiceData, imageBuffer);

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        // Send PDF
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoiceData.invoiceNumber}.pdf`);
        res.send(pdfBuffer);

    } catch (error) {
        console.error('Error generating invoice:', error);
        res.status(500).send(`Error: ${error.message}`);
    }
});

// API endpoint (with image path)
app.post('/api/generate-invoice', async (req, res) => {
    try {
        const { invoiceData, imagePath } = req.body;

        if (!imagePath || !fs.existsSync(imagePath)) {
            return res.status(400).json({ error: 'Image path is required and must exist' });
        }

        // Read image from file
        const imageBuffer = fs.readFileSync(imagePath);

        const pdfBuffer = await generateInvoicePdf(invoiceData, imageBuffer);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=invoice.pdf');
        res.send(pdfBuffer);

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// API endpoint (with base64 image)
app.post('/api/generate-invoice-base64', async (req, res) => {
    try {
        const { invoiceData, imageBase64 } = req.body;

        if (!imageBase64) {
            return res.status(400).json({ error: 'imageBase64 is required' });
        }

        // Convert base64 to buffer
        const imageBuffer = Buffer.from(imageBase64, 'base64');

        const pdfBuffer = await generateInvoicePdf(invoiceData, imageBuffer);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=invoice.pdf');
        res.send(pdfBuffer);

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Open http://localhost:${PORT} in your browser to test`);
});