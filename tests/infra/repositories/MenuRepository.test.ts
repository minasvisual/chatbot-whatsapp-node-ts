import { describe, expect, it } from 'vitest';
import { menuRepository } from '../../../src/infra/repositories/MenuRepository.js';

describe('InMemoryMenuRepository', () => {
  it('deve retornar opções do menu raiz', async () => {
    const rootOptions = await menuRepository.getRootMenuOptions();
    expect(rootOptions.length).toBeGreaterThan(0);
    expect(rootOptions.every((m) => m.parentId === null)).toBe(true);
  });

  it('deve retornar filhos corretos para um menu pai', async () => {
    const rootOptions = await menuRepository.getRootMenuOptions();
    const firstRoot = rootOptions[0];

    const children = await menuRepository.getChildren(firstRoot.id);
    expect(children.length).toBeGreaterThan(0);
    expect(children.every((m) => m.parentId === firstRoot.id)).toBe(true);
  });

  it('deve encontrar item por parentId e code', async () => {
    const selected = await menuRepository.findByParentAndCode(null, '1');
    expect(selected).not.toBeNull();
    expect(selected?.code).toBe('1');
    expect(selected?.parentId).toBeNull();
  });

  it('deve retornar null para combinação inválida de parentId e code', async () => {
    const found = await menuRepository.findByParentAndCode('not-existing', '999');
    expect(found).toBeNull();
  });
});

