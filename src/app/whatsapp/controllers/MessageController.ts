import wppweb from 'whatsapp-web.js';
import { getOrCreateSession } from '../../../infra/stores/sessionStore.ts';
import { menuRepository } from '../../../infra/repositories/MenuRepository.ts';
import type { MenuItem } from '../../../domain/whatsapp/menuTypes.ts';

const ATTENDANT_GROUP_ID = process.env.ATTENDANT_GROUP_ID;

const isTestEnv = process.env.NODE_ENV === 'test';
const delay = (ms: number) =>
  new Promise((res) => setTimeout(res, isTestEnv ? 0 : ms));

const buildMenuText = (title: string, options: MenuItem[]) => {
  const optionsText = options.map((opt) => `${opt.code} - ${opt.title}`).join('\n');
  return `${title}\n${optionsText}`;
};

export async function handleIncomingMessage(
  client: wppweb.Client,
  msg: wppweb.Message,
): Promise<void> {
  if (!msg.from || msg.from.endsWith('@g.us') || msg.isStatus) return;

  const textoOriginal = msg.body ? msg.body.trim() : '';
  const texto = textoOriginal.toLowerCase();

  const typing = async () => {
    await delay(2000);
    try {
      const chat = await msg.getChat();
      await chat.sendStateTyping();
    } catch (error) {
      console.warn('⚠️ Não foi possível exibir indicador de digitação:', error);
    }
    await delay(2000);
  };

  const userId = msg.from;
  const session = getOrCreateSession(userId);
  const contact = msg._data?.notifyName;
  const phoneNumber = msg.from.split('@')[0];

  const isMenuCommand = /^menu$/i.test(textoOriginal);

  // Primeira interação da sessão: sempre mostra o menu principal
  if (!session.hasGreeted) {
    await typing();

    const welcomeText = await menuRepository.getWelcomeMessage();
    const rootOptions = await menuRepository.getRootMenuOptions();

    const menuText = buildMenuText(welcomeText, rootOptions);

    await client.sendMessage(userId, menuText);

    session.currentMenuId = null;
    session.hasGreeted = true;
    return;
  }

  // Após a primeira interação, o usuário deve digitar "menu"
  // explicitamente para voltar a ver o menu principal.
  if (isMenuCommand) {
    await typing();

    const welcomeText = await menuRepository.getWelcomeMessage();
    const rootOptions = await menuRepository.getRootMenuOptions();

    const menuText = buildMenuText(welcomeText, rootOptions);

    await client.sendMessage(userId, menuText);

    session.currentMenuId = null;
    return;
  }

  const optionCode = texto;
  const parentId = session.currentMenuId;
  const selectedMenu = await menuRepository.findByParentAndCode(parentId, optionCode);

  if (!selectedMenu) {
    await client.sendMessage(
      userId,
      'Opção inválida. Por favor, envie um número válido do menu atual.',
    );
    return;
  }

  session.currentMenuId = selectedMenu.id;

  if (selectedMenu.actionType === 'SUBMENU') {
    await typing();
    const children = await menuRepository.getChildren(selectedMenu.id);
    const text = buildMenuText(selectedMenu.message, children);
    await client.sendMessage(userId, text);
    return;
  }

  if (selectedMenu.actionType === 'MESSAGE') {
    await typing();
    await client.sendMessage(userId, selectedMenu.message);
    return;
  }

  if (selectedMenu.actionType === 'ATTENDANT') {
    await typing();

    if (!ATTENDANT_GROUP_ID) {
      await client.sendMessage(
        userId,
        'No momento não foi possível chamar um atendente. Tente novamente mais tarde.',
      );
      return;
    }

    await client.sendMessage(
      ATTENDANT_GROUP_ID,
      `Novo atendimento solicitado por ${contact ?? 'cliente'} (${phoneNumber}).\n`+
      `Categoria: "${selectedMenu.title}"\n` +
      `Horário: "${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}"`,
    );

    await client.sendMessage(
      userId,
      'Um de nossos atendentes foi acionado e falará com você em breve.',
    );
  }
}

