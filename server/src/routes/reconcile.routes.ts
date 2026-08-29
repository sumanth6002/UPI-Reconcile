import { Router } from 'express';
import multer from 'multer';
import { healthCheckController, reconcileController } from '../controllers/reconcile.controller';

const router = Router();

// Configure multer with memory storage for fast in-memory reconciliation
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit per file
  },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.mimetype === 'text/plain' ||
      file.originalname.toLowerCase().endsWith('.csv');

    if (isCsv) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type for ${file.fieldname}. Only .csv files are supported.`));
    }
  }
});

// Health check endpoint
router.get('/health', healthCheckController);

// Reconciliation endpoint
router.post(
  '/reconcile',
  upload.fields([
    { name: 'bankFile', maxCount: 1 },
    { name: 'internalFile', maxCount: 1 }
  ]),
  reconcileController
);

export default router;
