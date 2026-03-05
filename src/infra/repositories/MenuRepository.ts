import type { MenuItem } from '../../domain/whatsapp/menuTypes.ts';

export interface MenuRepository {
  getWelcomeMessage(): Promise<string>;
  getRootMenuOptions(): Promise<MenuItem[]>;
  getChildren(parentId: string): Promise<MenuItem[]>;
  findByParentAndCode(parentId: string | null, code: string): Promise<MenuItem | null>;
}

// Implementação em memória baseada na árvore de menus atual.
// Pode ser substituída futuramente por uma implementação que use banco de dados.

const inMemoryMenus: MenuItem[] = [
  // Menu raiz (root = 0)
  {
    id: '1',
    parentId: null,
    code: '1',
    title: 'Fisioterapia',
    message: 'Sobre Fisioterapia, sobre qual assunto você deseja mais informações?',
    actionType: 'SUBMENU',
    active: true,
  },
  {
    id: '2',
    parentId: null,
    code: '2',
    title: 'Pilates',
    message:
      'Temos pilates pelo CASSERV, Gympass e descontos por convênios.\nPara qual unidade gostaria de atendimento?',
    actionType: 'SUBMENU',
    active: true,
  },

  // Submenus de Fisioterapia (root = 1)
  {
    id: '3',
    parentId: '1',
    code: '1',
    title: 'Marcar uma avaliação',
    message:
      'Para marcar uma avaliação, vou precisar de alguns dados. Um atendente irá continuar o atendimento.',
    actionType: 'ATTENDANT',
    active: true,
  },
  {
    id: '4',
    parentId: '1',
    code: '2',
    title: 'Desmarcar horário',
    message:
      'Para desmarcar seu horário, por favor informe o dia e horário marcado. Um atendente irá confirmar a alteração.',
    actionType: 'ATTENDANT',
    active: true,
  },
  {
    id: '5',
    parentId: '1',
    code: '3',
    title: 'Falar com atendente',
    message: 'Vou chamar um atendente de fisioterapia para falar com você.',
    actionType: 'ATTENDANT',
    active: true,
  },

  // Submenus de Pilates (root = 2)
  {
    id: '6',
    parentId: '2',
    code: '1',
    title: 'Vila pinto',
    message: 'Unidade Vila Pinto selecionada. Vou acionar um atendente para continuar seu atendimento.',
    actionType: 'ATTENDANT',
    active: true,
  },
  {
    id: '7',
    parentId: '2',
    code: '2',
    title: 'Bouganville',
    message: 'Unidade Bouganville selecionada. Vou acionar um atendente para continuar seu atendimento.',
    actionType: 'ATTENDANT',
    active: true,
  },
  {
    id: '8',
    parentId: '2',
    code: '3',
    title: 'Ribeiro',
    message: 'Unidade Ribeiro selecionada. Vou acionar um atendente para continuar seu atendimento.',
    actionType: 'ATTENDANT',
    active: true,
  },
];

class InMemoryMenuRepository implements MenuRepository {
  async getWelcomeMessage(): Promise<string> {
    return (
      'A Clínica Fisiocorpus agradece seu contato.\n' +
      'Digite o número do assunto que você deseja mais informações:\n'
    );
  }

  async getRootMenuOptions(): Promise<MenuItem[]> {
    return inMemoryMenus.filter((m) => m.parentId === null && m.active);
  }

  async getChildren(parentId: string): Promise<MenuItem[]> {
    return inMemoryMenus.filter((m) => m.parentId === parentId && m.active);
  }

  async findByParentAndCode(parentId: string | null, code: string): Promise<MenuItem | null> {
    const item = inMemoryMenus.find(
      (m) => m.parentId === parentId && m.code === code && m.active,
    );
    return item ?? null;
  }
}

export const menuRepository: MenuRepository = new InMemoryMenuRepository();

