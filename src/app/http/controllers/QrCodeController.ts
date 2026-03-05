import type { Request, Response } from 'express';
import QRCode from 'qrcode';
import { getLastQr } from '../../whatsapp/client/index.ts';

export class QrCodeController {
  static async show(req: Request, res: Response): Promise<void> {
    try {
      const lastQr = getLastQr();

      if (!lastQr) {
        res.status(503).send('QR Code ainda não foi gerado. Aguarde o WhatsApp iniciar.');
        return;
      }

      const dataUrl = await QRCode.toDataURL(lastQr);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`
        <html>
          <head>
            <title>QR Code WhatsApp</title>
            <meta charset="utf-8" />
            <style>
              body { 
                display: flex; 
                flex-direction: column; 
                align-items: center; 
                justify-content: center; 
                height: 100vh; 
                font-family: Arial, sans-serif; 
                background: #0f172a; 
                color: #e5e7eb;
              }
              .card {
                background: #020617;
                padding: 24px;
                border-radius: 16px;
                box-shadow: 0 20px 40px rgba(15,23,42,0.8);
                text-align: center;
              }
              img {
                width: 280px;
                height: 280px;
              }
              h1 {
                margin-bottom: 16px;
                font-size: 20px;
              }
              p {
                margin-top: 12px;
                font-size: 14px;
                color: #9ca3af;
              }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>Escaneie o QR Code</h1>
              <img src="${dataUrl}" alt="QR Code WhatsApp" />
              <p>Abra o WhatsApp &gt; Dispositivos conectados &gt; Conectar um dispositivo.</p>
            </div>
          </body>
        </html>
      `);
    } catch (error) {
      console.error('Erro ao gerar QRCode para HTTP:', error);
      res.status(500).send('Erro ao gerar QR Code.');
    }
  }
}

