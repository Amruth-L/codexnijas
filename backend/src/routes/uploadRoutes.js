import express from 'express';
import multer from 'multer';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/', protect, upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  try {
    let extractedText = '';

    if (req.file.mimetype === 'application/pdf') {
      const parser = new PDFParse({ data: req.file.buffer });
      const result = await parser.getText();
      await parser.destroy();
      extractedText = result.text;
    } else if (req.file.mimetype === 'text/plain') {
      extractedText = req.file.buffer.toString('utf8');
    } else {
      return res.status(400).json({ message: 'Unsupported file type. Only PDF and TXT are allowed.' });
    }

    res.json({ text: extractedText, filename: req.file.originalname });
  } catch (error) {
    console.error('Error parsing file:', error);
    res.status(500).json({ message: `Error processing file: ${error.message}` });
  }
});

export default router;
