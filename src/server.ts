// Ponto de entrada da aplicação.
// Aqui apenas orquestramos os módulos de infraestrutura e domínio.

import { initWhatsappClient } from './app/whatsapp/client/index.ts';
import { startHttpServer } from './infra/httpServer.ts';

initWhatsappClient();
startHttpServer();
