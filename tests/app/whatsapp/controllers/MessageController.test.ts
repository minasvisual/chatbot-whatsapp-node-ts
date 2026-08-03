import { describe, expect, it, vi } from 'vitest';
import type wppweb from 'whatsapp-web.js';
import { handleIncomingMessage } from '../../../../src/app/whatsapp/controllers/MessageController.js';

vi.mock('../../../src/infra/stores/sessionStore.js', () => {
  let session: any = null;
  return {
    getOrCreateSession: vi.fn((userId: string) => {
      if (!session) {
        session = { userId, currentMenuId: null, lastActivityAt: Date.now() };
      }
      return session;
    }),
  };
});

vi.mock('../../../src/infra/repositories/MenuRepository.js', async () => {
  const actual = await vi.importActual<typeof import('../../../src/infra/repositories/MenuRepository.js')>(
    '../../../src/infra/repositories/MenuRepository.js',
  );
  return actual;
});

describe('MessageController.handleIncomingMessage', () => {
  const createClientMock = () =>
    ({
      sendMessage: vi.fn(),
    }) as unknown as wppweb.Client;

  const createPrivateMessageMock = (body: string) =>
    ({
      from: '5511999999999@c.us',
      body,
      getChat: vi.fn().mockResolvedValue({ isGroup: false, sendStateTyping: vi.fn() }),
    }) as unknown as wppweb.Message;

  it('deve ignorar atualizações de status sem chamar getChat', async () => {
    const client = createClientMock();
    const getChat = vi.fn();
    const msg = {
      from: 'status@broadcast',
      isStatus: true,
      body: 'qualquer coisa',
      getChat,
    } as unknown as wppweb.Message;

    await handleIncomingMessage(client, msg);

    expect(getChat).not.toHaveBeenCalled();
    expect(client.sendMessage).not.toHaveBeenCalled();
  });

  it('deve responder com menu raiz em mensagem de saudação', async () => {
    const client = createClientMock();
    const msg = createPrivateMessageMock('Oi');

    await handleIncomingMessage(client, msg);

    expect(client.sendMessage).toHaveBeenCalledTimes(1);
    const [to, text] = (client.sendMessage as any).mock.calls[0];
    expect(to).toBe(msg.from);
    expect(text).toContain('A Clínica Fisiocorpus agradece seu contato.');
  });

  it('deve responder inválido quando opção não existe', async () => {
    const client = createClientMock();
    const msg = createPrivateMessageMock('99');

    await handleIncomingMessage(client, msg);

    expect(client.sendMessage).toHaveBeenCalledWith(
      msg.from,
      'Opção inválida. Por favor, envie um número válido do menu atual.',
    );
  });

  it('deve navegar para o submenu Fisioterapia ao escolher 1 após o menu raiz', async () => {
    const client = createClientMock();
    const greeting = createPrivateMessageMock('menu');
    const option = createPrivateMessageMock('1');

    await handleIncomingMessage(client, greeting);
    await handleIncomingMessage(client, option);

    // primeira chamada: menu raiz
    const firstCall = (client.sendMessage as any).mock.calls[0];
    expect(firstCall[1]).toContain('A Clínica Fisiocorpus agradece seu contato.');

    // segunda chamada: submenu de Fisioterapia
    const secondCall = (client.sendMessage as any).mock.calls[1];
    const text = secondCall[1] as string;
    expect(text).toContain('Sobre Fisioterapia, sobre qual assunto você deseja mais informações?');
    expect(text).toContain('Marcar uma avaliação');
    expect(text).toContain('Desmarcar horário');
    expect(text).toContain('Falar com atendente');
  });

  it('deve navegar para o submenu Pilates ao escolher 2 após o menu raiz', async () => {
    const client = createClientMock();
    const greeting = createPrivateMessageMock('menu');
    const option = createPrivateMessageMock('2');

    await handleIncomingMessage(client, greeting);
    await handleIncomingMessage(client, option);

    const secondCall = (client.sendMessage as any).mock.calls[1];
    const text = secondCall[1] as string;
    expect(text).toContain(
      'Temos pilates pelo CASSERV, Gympass e descontos por convênios.\nPara qual unidade gostaria de atendimento?',
    );
    expect(text).toContain('Vila pinto');
    expect(text).toContain('Bouganville');
    expect(text).toContain('Ribeiro');
  });

  it('deve responder normalmente mesmo quando getChat falha (indicador de digitação)', async () => {
    const client = createClientMock();
    const msg = {
      from: '5511999999999@c.us',
      body: 'menu',
      getChat: vi.fn().mockRejectedValue(new Error('r: r')),
    } as unknown as wppweb.Message;

    await handleIncomingMessage(client, msg);

    expect(client.sendMessage).toHaveBeenCalledTimes(1);
    const [to, text] = (client.sendMessage as any).mock.calls[0];
    expect(to).toBe(msg.from);
    expect(text).toContain('A Clínica Fisiocorpus agradece seu contato.');
  });
});

