# Invoice PDF Generator

A professional Node.js-based invoice generator that creates high-quality PDF invoices from data and images using `PDFKit`.

## 🚀 Features

- **PDF Generation**: Create invoices with custom branding (images/logos).
- **Multiple Integration Methods**:
    - Web Interface: Simple form for easy testing.
    - REST API: Support for file paths and Base64 encoded images.
- **Auto-Cleanup**: Automatically handles temporary file uploads.
- **Fast & Lightweight**: Built on `Express` and `PDFKit`.

## 🛠️ Prerequisites

- Node.js (v18.x or higher recommended)
- npm

## 📦 Installation

1. Clone the repository or download the source code.
2. Install dependencies:
   ```bash
   npm install
   ```

## 🚦 How to Run

### Start the Server
To run the server in production mode:
```bash
npm run server
```

### Development Mode (with auto-reload)
```bash
npm run dev
```

The server will be running at `http://localhost:3000`.

## 📖 Usage

### 1. Web Interface
Open `http://localhost:3000` in your browser to use the interactive form.

### 2. API Endpoints

#### **Generate via JSON (Image Path)**
`POST /api/generate-invoice`

```bash
curl -X POST http://localhost:3000/api/generate-invoice \
  -H "Content-Type: application/json" \
  -d '{
    "invoiceData": {
      "invoiceNumber": "INV-2026-001",
      "date": "2026-02-03",
      "customerName": "John Doe",
      "amount": "2,500.00"
    },
    "imagePath": "path/to/your/logo.png"
  }' \
  --output invoice.pdf
```

#### **Generate via JSON (Base64 Image)**
`POST /api/generate-invoice-base64`

```json
{
  "invoiceData": { ... },
  "imageBase64": "iVBORw0KGgoAAA..."
}
```

## 📂 Project Structure

- `invoice-generator.js`: Core logic for PDF generation.
- `server-example.js`: Express server with API and Form endpoints.
- `uploads/`: Temporary storage for uploaded images.

## 📜 License
MIT
