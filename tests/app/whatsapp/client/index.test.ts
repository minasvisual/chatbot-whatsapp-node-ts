import { beforeEach, describe, expect, it, vi } from 'vitest';

const initializeMock = vi.fn();
const registeredHandlers: Record<string, (...args: unknown[]) => unknown> = {};
const clientInstance = {
  on: vi.fn((event: string, handler: (...args: unknown[]) => unknown) => {
    registeredHandlers[event] = handler;
  }),
  initialize: initializeMock,
};

vi.mock('whatsapp-web.js', () => ({
  default: {
    Client: vi.fn(function () {
      return clientInstance;
    }),
    LocalAuth: vi.fn(),
  },
}));

vi.mock('qrcode-terminal', () => ({
  default: {
    generate: vi.fn(),
  },
}));

vi.mock('../../../../src/app/whatsapp/controllers/MessageController.ts', () => ({
  handleIncomingMessage: vi.fn(() => Promise.reject(new Error('boom'))),
}));

describe('initWhatsappClient', () => {
  beforeEach(async () => {
    initializeMock.mockReset();
    initializeMock.mockImplementation(() => Promise.resolve());
    clientInstance.on.mockClear();
    Object.keys(registeredHandlers).forEach((key) => delete registeredHandlers[key]);
    clientInstance.initialize = initializeMock;

    const { handleIncomingMessage } = await import(
      '../../../../src/app/whatsapp/controllers/MessageController.ts'
    );
    (handleIncomingMessage as ReturnType<typeof vi.fn>).mockClear();
  });

  it('deve inicializar o cliente sem quebrar quando initialize falhar', async () => {
    const { initWhatsappClient } = await import('../../../../src/app/whatsapp/client/index.ts');

    initializeMock.mockRejectedValueOnce(new Error('boom'));

    const result = initWhatsappClient();

    expect(result).toBe(clientInstance);
    await Promise.resolve();
  });

  it('deve tratar falhas no processamento de mensagens sem lançar exceção', async () => {
    const { initWhatsappClient } = await import('../../../../src/app/whatsapp/client/index.ts');

    initWhatsappClient();

    const handler = registeredHandlers.message;
    expect(handler).toBeTypeOf('function');
    expect(() => handler?.({})).not.toThrow();
    await Promise.resolve();
  });

  it('deve ignorar mensagens do histórico reenviadas ao conectar (anteriores ao ready)', async () => {
    const { initWhatsappClient } = await import('../../../../src/app/whatsapp/client/index.ts');
    const { handleIncomingMessage } = await import(
      '../../../../src/app/whatsapp/controllers/MessageController.ts'
    );

    initWhatsappClient();

    registeredHandlers.ready?.();

    const oldMessage = { timestamp: Math.floor(Date.now() / 1000) - 3600 };
    registeredHandlers.message?.(oldMessage);
    await Promise.resolve();

    expect(handleIncomingMessage).not.toHaveBeenCalled();
  });

  it('deve processar mensagens novas recebidas após o client ficar pronto', async () => {
    const { initWhatsappClient } = await import('../../../../src/app/whatsapp/client/index.ts');
    const { handleIncomingMessage } = await import(
      '../../../../src/app/whatsapp/controllers/MessageController.ts'
    );

    initWhatsappClient();

    registeredHandlers.ready?.();

    const newMessage = { timestamp: Math.floor(Date.now() / 1000) + 10 };
    registeredHandlers.message?.(newMessage);
    await Promise.resolve();

    expect(handleIncomingMessage).toHaveBeenCalledWith(clientInstance, newMessage);
  });
});
