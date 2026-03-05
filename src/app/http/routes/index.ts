import type { Express } from 'express';
import { QrCodeController } from '../controllers/QrCodeController.ts';

export function registerRoutes(app: Express): void {
  app.get('/qrcode', QrCodeController.show);
}

