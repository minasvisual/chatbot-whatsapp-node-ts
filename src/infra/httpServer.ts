import express from 'express';
import { registerRoutes } from '../app/http/routes/index.ts';

export function startHttpServer(): void {
  const app = express();
  registerRoutes(app);

  const PORT = Number(process.env.PORT) || 3000;

  app.listen(PORT, () => {
    console.log(`🌐 Servidor HTTP para QR Code rodando em http://localhost:${PORT}/qrcode`);
  });
}

