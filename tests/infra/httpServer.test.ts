import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('express', () => {
  const listen = vi.fn((_port: number, cb?: () => void) => {
    if (cb) cb();
    return { close: vi.fn() };
  });

  const appMock = {
    get: vi.fn(),
    listen,
  };

  return {
    default: vi.fn(() => appMock),
  };
});

vi.mock('../../src/app/http/routes/index.js', () => ({
  registerRoutes: vi.fn(),
}));

import express from 'express';
import { registerRoutes } from '../../src/app/http/routes/index.js';
import { startHttpServer } from '../../src/infra/httpServer.js';

describe('startHttpServer', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('deve registrar rotas e iniciar o servidor na porta padrão 3000', () => {
    // @ts-expect-error mock
    const app = (express as any)();

    startHttpServer();

    expect(registerRoutes).toHaveBeenCalledWith(app);
    expect(app.listen).toHaveBeenCalledWith(3000, expect.any(Function));
  });

  it('deve respeitar a porta definida em process.env.PORT', () => {
    process.env.PORT = '4000';
    // @ts-expect-error mock
    const app = (express as any)();

    startHttpServer();

    expect(app.listen).toHaveBeenCalledWith(4000, expect.any(Function));
  });
});

