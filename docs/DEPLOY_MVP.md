# Deploy MVP do FiscalFlow

Este guia coloca o FiscalFlow online como piloto gratuito ou de baixo custo. A ideia e publicar primeiro para demonstracao e validacao com poucos usuarios, nao para operacao fiscal critica.

## Arquitetura sugerida

- Frontend: Vercel ou Netlify como site estatico
- Backend: Render como Web Service Node.js
- Banco: MySQL gratuito/baixo custo externo, ou adaptacao futura para PostgreSQL/Supabase
- Dominio: subdominio gratuito da plataforma no piloto

## Antes de publicar

1. Suba o projeto para um repositorio GitHub.
2. Confirme que `npm run check` passa localmente.
3. Confirme que `npm run db:init` funciona no banco escolhido.
4. Defina uma URL para o backend, por exemplo `https://fiscalflow-api.onrender.com`.
5. Defina uma URL para o frontend, por exemplo `https://fiscalflow.vercel.app`.

## Backend no Render

O arquivo `render.yaml` ja deixa uma base de Blueprint para o backend.

Variaveis que voce precisa preencher no Render:

- `CORS_ORIGIN`: URL publica do frontend
- `DB_HOST`: host do MySQL
- `DB_PORT`: porta do MySQL, geralmente `3306`
- `DB_USER`: usuario do MySQL
- `DB_PASSWORD`: senha do MySQL
- `DB_NAME`: nome do banco, por padrao `fiscalflow`
- `JWT_SECRET`: chave privada longa, gerada automaticamente pelo Blueprint ou configurada manualmente

Comando de build:

```bash
npm install
```

Comando de start:

```bash
npm start
```

Health check:

```text
/api/health
```

## Banco de dados

O projeto atual usa MySQL. Para o piloto, escolha uma das opcoes:

- MySQL local exposto temporariamente apenas para teste interno
- MySQL gerenciado gratuito/baixo custo
- Servico compativel com MySQL
- Adaptacao futura para PostgreSQL caso a escolha seja Supabase ou Render PostgreSQL

Depois de criar o banco, execute o script `backend/database.sql` no banco publicado. Se tiver acesso ao terminal com as variaveis configuradas, tambem pode usar:

```bash
npm run db:init
```

## Frontend na Vercel

Na Vercel, publique a pasta `frontend` como projeto estatico.

Configuracao sugerida:

- Framework Preset: Other
- Root Directory: `frontend`
- Build Command: vazio
- Output Directory: vazio ou `frontend`, conforme a tela da plataforma

Antes de publicar, ajuste o arquivo:

```text
frontend/assets/js/config.js
```

Use a URL publica do backend:

```js
window.FISCALFLOW_API_URL = "https://fiscalflow-api.onrender.com";
```

Depois disso, atualize no Render:

```env
CORS_ORIGIN=https://fiscalflow.vercel.app
```

## Testes apos publicar

1. Abrir `/login.html`
2. Entrar com `admin@fiscalflow.com` e `123456`
3. Validar dashboard
4. Cadastrar um cliente de teste
5. Cadastrar uma nota simulada
6. Marcar nota como paga
7. Gerar PDF da nota
8. Exportar relatorio em PDF e Excel/CSV
9. Entrar com contador e validar restricoes de permissao

## Aviso para o piloto

Use dados ficticios ou controlados. O MVP nao emite nota fiscal oficial, nao substitui contador e nao deve armazenar dados sensiveis de producao sem contrato, backup e politica de privacidade.
