# clickmanager-app

ERP principal do ClickManager, desenvolvido em Angular. É o painel utilizado
pelos clientes para operar empresa, catálogo, orçamentos, site, ClickTV e os
demais módulos contratados.

## Documentação do ecossistema

A documentação geral da arquitetura, infraestrutura, ambiente local e operação
do ClickManager está em:

https://github.com/Code2YouLabs/clickmanager-docs

## Requisitos

- Node.js 20 ou superior;
- npm;
- `clickmanager-backend` disponível em `http://localhost:8080`;
- Docker, somente para execução em container.

## Subir localmente

```bash
npm install
npm start
```

Acesse `https://localhost:4200`. O servidor Angular encaminha `/api/**` e
`/auth/**` ao Backend local em `http://127.0.0.1:8080` pelo `proxy.dev.json`.
O site público multiempresa usa `http://localhost:4500`.

### Login local com Google

Em **Google Auth Platform → Clientes**, abra o cliente OAuth do tipo **Aplicativo
da Web** cujo ID corresponde à configuração de desenvolvimento em
`src/environments/environment.ts`. Cadastre `https://localhost:4200` em
**Origens JavaScript autorizadas**. Use somente esquema, host e porta.

Configure o mesmo ID público em `GOOGLE_IDENTITY_CLIENT_ID` no Backend local e
use `CLICKMANAGER_IDENTIDADE_ERP_ORIGEM=https://localhost:4200`. Se o
Backend receber uma alteração de configuração, reinicie-o antes de testar.

O erro `400: origin_mismatch` indica que o Google recusou a origem para
esse cliente. Esse fluxo do App recebe a credencial por callback JavaScript.
[Configuração oficial do Google Identity Services](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid).

## Testar e gerar o build

```bash
npm test -- --watch=false
npm run build:prod
```

O build é gerado em `dist/clickmanager-app/browser`.

## Subir com Docker

```bash
docker build -t clickmanager-app .
docker run --rm -p 8081:80 clickmanager-app
```

Acesse `http://localhost:8081`.

## Produção

- domínio: `https://app.clickmanager.com.br`;
- imagem: `ghcr.io/leonardombr89/clickmanager-app:latest`;
- serviço no compose da VPS: `app`;
- build: `.github/workflows/build-app.yml`;
- deploy: `.github/workflows/deploy-app.yml`.

O push na `main` gera a imagem e o workflow de deploy atualiza somente `app`.
São necessários os secrets `SSH_HOST`, `SSH_USER` e `SSH_PRIVATE_KEY`.

Deploy manual na VPS:

```bash
cd /opt/clickmanager
docker-compose -f docker-compose.prod.yml pull app
docker-compose -f docker-compose.prod.yml up -d --no-deps app
docker-compose -f docker-compose.prod.yml ps app
```

Em produção, chamadas para `/api/` e `/auth/` são relativas ao domínio e devem
ser encaminhadas pelo proxy principal para o backend.

## Arquitetura proposta de sessão

O [guia de integração de Identidade e sessões](docs/development/identidade-sessoes-guia-recorte-1-3-1-0.md) descreve o consumo planejado para o Recorte 1.3.1.2.
