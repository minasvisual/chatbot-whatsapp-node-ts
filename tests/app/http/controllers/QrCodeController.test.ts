import { describe, expect, it, vi } from 'vitest';
import QRCode from 'qrcode';
import { QrCodeController } from '../../../../src/app/http/controllers/QrCodeController.js';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue('data:image/png;base64,FAKE'),
  },
}));

vi.mock('../../../../src/app/whatsapp/client/index.js', () => ({
  getLastQr: vi.fn(),
}));

import { getLastQr } from '../../../../src/app/whatsapp/client/index.js';

describe('QrCodeController', () => {
  it('deve responder 503 quando QR não foi gerado', async () => {
    (getLastQr as unknown as vi.Mock).mockReturnValue(null);

    const send = vi.fn();
    const status = vi.fn(() => ({ send }));

    const req = {} as any;
    const res = { status } as any;

    await QrCodeController.show(req, res);

    expect(status).toHaveBeenCalledWith(503);
    expect(send).toHaveBeenCalledWith('QR Code ainda não foi gerado. Aguarde o WhatsApp iniciar.');
  });

  it('deve gerar dataURL e responder HTML quando QR existir', async () => {
    (getLastQr as unknown as vi.Mock).mockReturnValue('QR_DATA');

    const setHeader = vi.fn();
    const send = vi.fn();

    const req = {} as any;
    const res = { setHeader, send } as any;

    await QrCodeController.show(req, res);

    expect(QRCode.toDataURL).toHaveBeenCalledWith('QR_DATA');
    expect(setHeader).toHaveBeenCalledWith('Content-Type', 'text/html; charset=utf-8');
    expect(send).toHaveBeenCalledWith(expect.stringContaining('<img src="data:image/png;base64,FAKE"'));
  });
});

