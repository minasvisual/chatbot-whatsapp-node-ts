import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getOrCreateSession } from '../../../src/infra/stores/sessionStore.js';

describe('sessionStore', () => {
  const userId = 'user-1';
  const realDateNow = Date.now;

  beforeEach(() => {
    let now = 0;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
  });

  afterEach(() => {
    // @ts-expect-error restore
    Date.now = realDateNow;
  });

  it('deve criar uma nova sessão quando não existir', () => {
    const session = getOrCreateSession(userId);
    expect(session.userId).toBe(userId);
    expect(session.currentMenuId).toBeNull();
    expect(typeof session.lastActivityAt).toBe('number');
    expect(session.hasGreeted).toBe(false);
  });

  it('deve reutilizar sessão se não passou 1h', () => {
    const first = getOrCreateSession(userId);

    const firstLastActivity = first.lastActivityAt;
    (Date.now as any).mockImplementation(() => firstLastActivity + 30 * 60 * 1000);

    const second = getOrCreateSession(userId);

    expect(second).toBe(first);
    expect(second.lastActivityAt).toBe(firstLastActivity + 30 * 60 * 1000);
  });

  it('deve recriar sessão se passou mais de 1h', () => {
    const first = getOrCreateSession(userId);

    const firstLastActivity = first.lastActivityAt;
    (Date.now as any).mockImplementation(() => firstLastActivity + 61 * 60 * 1000);

    const second = getOrCreateSession(userId);

    expect(second).not.toBe(first);
    expect(second.currentMenuId).toBeNull();
    expect(second.userId).toBe(userId);
  });
});

