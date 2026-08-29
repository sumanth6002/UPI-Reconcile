import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import reconcileRouter from './routes/reconcile.routes';

export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(cors({
    origin: '*', // Allow client requests
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // API Routes
  app.use('/api', reconcileRouter);

  // Root fallback
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      name: 'UPI Reconcile API',
      version: '1.0.0',
      description: 'Transaction Reconciliation & Discrepancy Detection Platform',
      endpoints: {
        health: 'GET /api/health',
        reconcile: 'POST /api/reconcile (multipart/form-data with bankFile and internalFile)'
      }
    });
  });

  // Global Error Handler (handles Multer errors and uncaught exceptions)
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err);
    res.status(err.status || 400).json({
      error: err.message || 'An unexpected error occurred during the request.'
    });
  });

  return app;
}
