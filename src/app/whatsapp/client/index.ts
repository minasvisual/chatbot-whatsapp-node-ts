import qrcodeTerminal from 'qrcode-terminal';
import wppweb from 'whatsapp-web.js';
import { handleIncomingMessage } from '../controllers/MessageController.ts';

const { Client, LocalAuth } = wppweb;

let lastQr: string | null = null;

export function getLastQr(): string | null {
  return lastQr;
}

export function initWhatsappClient(): wppweb.Client {
  const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--single-process',
      ],
    },
  });

  client.on('qr', (qr) => {
    lastQr = qr;
    console.log('📲 Novo QR Code gerado. Acesse /qrcode no servidor HTTP para escanear.');
    qrcodeTerminal.generate(qr, { small: true });
  });

  client.on('ready', () => {
    console.log('✅ Tudo certo! WhatsApp conectado.');
  });

  client.on('disconnected', (reason) => {
    console.log('⚠️ Desconectado:', reason);
  });

  client.on('message', async (msg) => {
    await handleIncomingMessage(client, msg);
  });

  client.initialize();

  return client;
}

