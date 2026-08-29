import { Request, Response } from 'express';
import { parseCSV } from '../services/parser.service';
import { reconcileTransactions } from '../services/matcher.service';

export const reconcileController = async (req: Request, res: Response): Promise<void> => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    if (!files || !files.bankFile || !files.internalFile) {
      res.status(400).json({
        error: 'Missing required files. Please upload both bankFile and internalFile (CSV format).'
      });
      return;
    }

    const bankFile = files.bankFile[0];
    const internalFile = files.internalFile[0];

    if (!bankFile.buffer || bankFile.buffer.length === 0) {
      res.status(400).json({
        error: 'The uploaded Bank / UPI CSV file is empty.'
      });
      return;
    }

    if (!internalFile.buffer || internalFile.buffer.length === 0) {
      res.status(400).json({
        error: 'The uploaded Internal CSV file is empty.'
      });
      return;
    }

    // Parse Bank CSV
    const bankParseResult = parseCSV(bankFile.buffer, 'bank');
    if (bankParseResult.errors.length > 0) {
      res.status(400).json({
        error: `Bank CSV error: ${bankParseResult.errors.join('; ')}`,
        details: bankParseResult.errors
      });
      return;
    }

    // Parse Internal CSV
    const internalParseResult = parseCSV(internalFile.buffer, 'internal');
    if (internalParseResult.errors.length > 0) {
      res.status(400).json({
        error: `Internal CSV error: ${internalParseResult.errors.join('; ')}`,
        details: internalParseResult.errors
      });
      return;
    }

    // Run reconciliation matching engine
    const reconciliationResult = reconcileTransactions(
      bankParseResult.transactions,
      internalParseResult.transactions
    );

    // Enrich metadata
    reconciliationResult.meta.bankFilename = bankFile.originalname;
    reconciliationResult.meta.internalFilename = internalFile.originalname;

    res.status(200).json(reconciliationResult);
  } catch (error: any) {
    console.error('Reconciliation processing error:', error);
    res.status(500).json({
      error: 'An internal error occurred during reconciliation processing.',
      details: error.message || String(error)
    });
  }
};

export const healthCheckController = (_req: Request, res: Response): void => {
  res.status(200).json({
    status: 'ok',
    message: 'UPI Reconcile API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
};
