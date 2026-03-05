export type SessionState = {
  userId: string;
  currentMenuId: string | null;
  lastActivityAt: number;
  hasGreeted: boolean;
};

const ONE_HOUR_MS = 60 * 60 * 1000;

const sessions = new Map<string, SessionState>();

export function getOrCreateSession(userId: string): SessionState {
  const now = Date.now();
  const existing = sessions.get(userId);

  if (existing && now - existing.lastActivityAt <= ONE_HOUR_MS) {
    existing.lastActivityAt = now;
    return existing;
  }

  const fresh: SessionState = {
    userId,
    currentMenuId: null,
    lastActivityAt: now,
    hasGreeted: false,
  };

  sessions.set(userId, fresh);
  return fresh;
}

setInterval(() => {
  const now = Date.now();
  for (const [userId, session] of sessions.entries()) {
    if (now - session.lastActivityAt > ONE_HOUR_MS) {
      sessions.delete(userId);
    }
  }
}, 5 * 60 * 1000);

