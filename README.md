# FiscalFlow

FiscalFlow e um sistema web para empresas, autonomos e contadores que ainda fazem controle de clientes, notas, impostos e relatorios de forma manual em papel ou planilhas. O projeto foi pensado como um MVP visual e funcional, com foco em organizacao operacional, demonstracao comercial e base limpa para evolucao futura.

Nesta primeira fase, o sistema nao realiza emissao fiscal oficial e nao integra com prefeitura, SEFAZ ou provedores de NFS-e/NF-e. O objetivo e validar o fluxo de uso, testar aderencia com clientes reais e preparar o terreno para uma futura versao profissional.

## Principais recursos

- Login com niveis de acesso: administrador, financeiro, contador e funcionario
- Dashboard com metricas operacionais e graficos
- CRUD de clientes
- CRUD de servicos e produtos
- Cadastro e acompanhamento de notas simuladas
- Controle de status de pagamento
- Gestao de impostos estimados
- Relatorios com exportacao PDF e Excel/CSV
- Configuracoes da empresa e dados do contador
- Frontend preparado para usar backend em outro dominio no deploy

## Estrutura do projeto

```text
fiscalflow/
|- backend/
|  |- server.js
|  |- package.json
|  |- db.js
|  |- database.sql
|  |- init-db.js
|  |- controllers/
|  |- middleware/
|  `- routes/
|- frontend/
|  |- index.html
|  |- login.html
|  |- dashboard.html
|  |- clientes.html
|  |- servicos.html
|  |- notas.html
|  |- impostos.html
|  |- relatorios.html
|  |- usuarios.html
|  |- configuracoes.html
|  `- assets/
|- PLANO_DEPLOY.md
`- README.md
```

## Requisitos

- Node.js 18 ou superior
- MySQL 8 ou compativel
- npm 9 ou superior

## Como rodar localmente

1. Instale as dependencias na raiz do projeto:

```bash
npm install
```

2. Copie o arquivo de exemplo de ambiente:

```bash
copy backend\\.env.example backend\\.env
```

3. Ajuste as credenciais do banco no arquivo `backend/.env`, se o seu MySQL nao usar `root` sem senha.

4. Crie e popule o banco pelo Node:

```bash
npm run db:init
```

Se voce tiver o cliente `mysql` instalado e preferir importar manualmente:

```bash
mysql -u root -p < backend/database.sql
```

5. Inicie o projeto:

```bash
npm start
```

6. Acesse no navegador:

```text
http://localhost:3000/login.html
```

## Usuarios de demonstracao

- `admin@fiscalflow.com` / `123456`
- `financeiro@fiscalflow.com` / `123456`
- `contador@fiscalflow.com` / `123456`
- `funcionario@fiscalflow.com` / `123456`

## Variaveis de ambiente

O backend usa as variaveis do arquivo `backend/.env`.

```env
PORT=3000
CORS_ORIGIN=*
JWT_SECRET=troque-este-segredo-em-producao
JWT_EXPIRES_IN_SECONDS=28800
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=fiscalflow
```

Para deploy com frontend separado, troque `CORS_ORIGIN=*` pela URL real do frontend, por exemplo:

```env
CORS_ORIGIN=https://fiscalflow.vercel.app
```

Em ambiente online, tambem troque `JWT_SECRET` por uma chave longa e privada. Essa chave assina os tokens de login. Se ela for exposta, usuarios mal-intencionados podem tentar forjar sessoes.

## Configuracao do frontend online

O arquivo [frontend/assets/js/config.js](./frontend/assets/js/config.js) define a URL da API usada pelo frontend.

Em ambiente local, ele pode ficar vazio:

```js
window.FISCALFLOW_API_URL = "";
```

Em ambiente online com backend separado, configure a URL publica do Render ou servico equivalente:

```js
window.FISCALFLOW_API_URL = "https://fiscalflow-api.onrender.com";
```

## Observacoes importantes

- As notas cadastradas no MVP sao simuladas.
- Os impostos exibidos sao estimativas e devem ser validados por um contador.
- Senhas sao armazenadas com hash PBKDF2 e tokens de login sao assinados com expiracao.
- O projeto atual usa MySQL. Se a estrategia de deploy piloto usar PostgreSQL ou Supabase, sera necessario adaptar a camada de banco antes da publicacao.
- O MVP tem headers basicos de seguranca, CORS configuravel e limite simples de tentativas no login, mas producao real exige revisao de seguranca mais completa.

## Estrategia de publicacao online

O FiscalFlow pode comecar como um MVP online gratuito ou de custo muito baixo, com foco em demonstracao, validacao e testes com poucos usuarios. Nessa fase inicial, o objetivo nao e operar como sistema fiscal oficial, e sim provar valor para o cliente com um link publico, fluxo navegavel e dados controlados.

Depois da validacao, a recomendacao e migrar para uma estrutura profissional com dominio proprio, backup, monitoramento, banco gerenciado, controles de seguranca e eventual integracao fiscal oficial. O plano completo dessa evolucao esta documentado em [PLANO_DEPLOY.md](./PLANO_DEPLOY.md).

## Materiais de apoio

- [Deploy MVP](./docs/DEPLOY_MVP.md): passo a passo pratico para publicar frontend, backend e banco.
- [Checklist Comercial](./docs/CHECKLIST_COMERCIAL.md): roteiro de preparacao antes de apresentar para cliente.
- [Roteiro de Demonstracao](./docs/ROTEIRO_DEMO.md): apresentacao guiada de 10 a 15 minutos.
- [Importacao de Dados](./docs/IMPORTACAO_DADOS.md): como trazer clientes antigos por CSV.
