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
      ],
    },
  });

  client.on('qr', (qr) => {
    lastQr = qr;
    console.log('📲 Novo QR Code gerado. Acesse /qrcode no servidor HTTP para escanear.');
    qrcodeTerminal.generate(qr, { small: true });
  });

  let readyAt: number | null = null;

  client.on('ready', () => {
    readyAt = Math.floor(Date.now() / 1000);
    console.log('✅ Tudo certo! WhatsApp conectado.');
  });

  client.on('disconnected', (reason) => {
    console.log('⚠️ Desconectado:', reason);
  });

  client.on('message', (msg) => {
    // Ao conectar, o WhatsApp Web reenvia o histórico recente como eventos
    // 'message'. Sem esse filtro, contatos antigos "recebem" o menu de novo.
    if (readyAt !== null && msg.timestamp < readyAt) return;

    void handleIncomingMessage(client, msg).catch((error) => {
      console.error('❌ Erro ao processar mensagem:', error);
    });
  });

  void client.initialize().catch((error) => {
    console.error('❌ Falha ao inicializar o cliente WhatsApp:', error);
  });

  return client;
}

