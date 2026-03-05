export type MenuActionType = 'SUBMENU' | 'ATTENDANT' | 'MESSAGE';

export interface MenuItem {
  id: string;
  parentId: string | null;
  code: string;
  title: string;
  message: string;
  actionType: MenuActionType;
  payload?: string | null;
  active: boolean;
}

