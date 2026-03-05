# Bot de Atendimento WhatsApp (Menus Dinâmicos)

Bot de atendimento via WhatsApp baseado em menus dinâmicos, com:
- Navegação por texto entre menus configuráveis
- Sessão em memória com expiração de 1h
- Chamada de atendente (envio para grupo WhatsApp)
- Exibição de QRCode via HTTP para facilitar o pareamento

---

## Requisitos técnicos

- **Node.js**: **>= 24.0.0** (é o requisito configurado em `package.json`)
- **npm**: versão recente (>= 10 recomendado)
- **WhatsApp** em um celular para fazer o pareamento via QRCode
- Acesso à internet na máquina que rodará o bot (para o WhatsApp Web funcionar)

---

## Instalação

1. Clone o repositório ou copie os arquivos para a máquina desejada.
2. Na raiz do projeto, instale as dependências:

```bash
npm install
```

3. Configure o arquivo `.env` na raiz (se ainda não existir):

```env
PORT=3000                             # Porta HTTP para exibir o QRCode
ATTENDANT_GROUP_ID=5511999999999-123456789@g.us  # ID do grupo de atendentes no WhatsApp
```

> O `ATTENDANT_GROUP_ID` deve ser o ID do grupo que receberá os pedidos de atendimento.

---

## Executando em ambiente de desenvolvimento

Na raiz do projeto:

```bash
npm run dev
```

Com isso:
- O processo Node será iniciado com `src/server.ts` (TypeScript strip types embutido).
- O cliente WhatsApp será inicializado.
- Um servidor HTTP será iniciado na porta configurada (`PORT`, padrão `3000`).

Para parear o WhatsApp:
1. Aguarde o log indicando que o QR foi gerado.
2. Acesse em um navegador da mesma rede:

```text
http://localhost:3000/qrcode
```

3. No celular, abra o WhatsApp → **Dispositivos conectados** → **Conectar um dispositivo** e escaneie o QRCode.

---

## Executando testes

O projeto usa **Vitest** para testes unitários.

Para rodar todos os testes:

```bash
npm test
```

Os testes ficam na pasta `tests/`, espelhando a estrutura de `src/`:

- `tests/infra/**` → testa arquivos de `src/infra/**`
- `tests/app/**` → testa arquivos de `src/app/**`

---

## Estrutura principal do projeto

- `src/server.ts`  
  Ponto de entrada. Apenas orquestra:
  - Inicialização do cliente WhatsApp
  - Inicialização do servidor HTTP

- `src/app/whatsapp/**`  
  Camada de **aplicação** para WhatsApp:
  - `client/index.ts`: cria e configura o cliente do `whatsapp-web.js` e registra eventos.
  - `controllers/MessageController.ts`: fluxo de mensagens, navegação de menus e chamada de atendente.

- `src/app/http/**`  
  Camada de **aplicação HTTP**:
  - `controllers/QrCodeController.ts`: gera o HTML com o QRCode.
  - `routes/index.ts`: registro das rotas HTTP.

- `src/infra/**`  
  Camada de **infraestrutura**:
  - `httpServer.ts`: inicializa o servidor Express.
  - `repositories/MenuRepository.ts`: implementação em memória dos menus.
  - `stores/sessionStore.ts`: armazenamento em memória de sessões com expiração de 1h.

- `src/domain/**`  
  Camada de **domínio**:
  - `whatsapp/menuTypes.ts`: tipos de menu (entidades de domínio).

---

## Execução em produção com PM2

### 1. Instalar PM2 globalmente

```bash
npm install -g pm2
```

### 2. Garantir variáveis de ambiente em produção

No servidor de produção, configure as variáveis (por exemplo, via arquivo `.env` + `dotenv` ou diretamente no ambiente do sistema):

```bash
export PORT=3000
export ATTENDANT_GROUP_ID=5511999999999-123456789@g.us
```

(Em Windows PowerShell, use `$env:PORT="3000"` e `$env:ATTENDANT_GROUP_ID="..."`.)

### 3. Arquivo de configuração PM2 (`ecosystem.config.cjs`)

Crie um arquivo `ecosystem.config.cjs` na raiz do projeto:

```js
module.exports = {
  apps: [
    {
      name: 'wpp-bot',
      script: 'src/server.ts',
      interpreter: 'node',
      args: ['--experimental-strip-types'],
      env: {
        NODE_ENV: 'production',
        PORT: process.env.PORT || 3000,
        ATTENDANT_GROUP_ID: process.env.ATTENDANT_GROUP_ID,
      },
      watch: false,
      max_restarts: 10,
      restart_delay: 5000,
    },
  ],
};
```

> Observação: como o projeto usa `"type": "module"` e TypeScript sem build, usamos `node --experimental-strip-types` diretamente no arquivo `src/server.ts`, assim como nos scripts de `package.json`.

### 4. Subir a aplicação com PM2

Na raiz do projeto:

```bash
pm2 start ecosystem.config.cjs
```

Ver status:

```bash
pm2 ls
```

Logs:

```bash
pm2 logs wpp-bot
```

Reiniciar após mudança de código:

```bash
pm2 restart wpp-bot
```

Salvar configuração para reiniciar junto com o sistema:

```bash
pm2 save
pm2 startup
```

---

## Fluxo básico de uso em produção

1. Clonar o projeto no servidor.
2. Rodar `npm install`.
3. Configurar `PORT` e `ATTENDANT_GROUP_ID` no ambiente ou no `ecosystem.config.cjs`.
4. Subir com `pm2 start ecosystem.config.cjs`.
5. No navegador do servidor (ou máquina com acesso à porta), abrir:

```text
http://SEU_HOST:PORT/qrcode
```

6. Parear o WhatsApp escaneando o QRCode.
7. A partir daí, os clientes podem enviar mensagens para o número conectado e navegar pelos menus configurados. 

