# Plano de Deploy do FiscalFlow

## 1. Visao geral

O FiscalFlow sera colocado online primeiro como um MVP piloto. Isso significa uma versao funcional, com aparencia profissional e fluxo real de uso, mas ainda sem emissao fiscal oficial e sem integracao com prefeitura, SEFAZ ou provedores externos de nota fiscal.

Nesta fase, o sistema servira para:

- Organizar clientes
- Cadastrar servicos e produtos
- Registrar notas simuladas
- Acompanhar pagamentos
- Visualizar impostos estimados
- Gerar relatorios
- Demonstrar o valor do sistema para empresas, autonomos e contadores

O foco inicial nao e atender obrigacoes fiscais automaticas. O foco e validar se o cliente realmente usaria o sistema no dia a dia e se vale a pena investir na versao profissional.

## 2. Estrategia sem custo inicial

Para colocar o FiscalFlow online sem custo inicial ou com custo muito baixo, podemos usar plataformas gratuitas ou com camadas free.

### Frontend

Opcoes viaveis:

- Vercel
- Netlify
- Render Static Site

Essas plataformas permitem publicar o frontend com link publico, HTTPS e deploy simples a partir de um repositorio GitHub.

### Backend

Opcao recomendada para piloto:

- Render para aplicar deploy do Node.js com plano gratuito ou de baixo custo

Com isso, o backend pode ficar acessivel por URL publica para atender login, clientes, notas, impostos e relatorios.

### Banco de dados

Alternativas gratuitas ou de entrada:

- Supabase
- Render PostgreSQL
- Outra opcao gratuita equivalente

Observacao importante:

O MVP atual do FiscalFlow foi estruturado com MySQL. Se a estrategia escolhida usar Supabase ou PostgreSQL no piloto, sera necessario adaptar a camada de banco antes do deploy. Isso nao invalida a estrategia. Apenas significa que a publicacao gratuita pode exigir um pequeno ajuste tecnico para compatibilizar a persistencia com a plataforma escolhida.

### Dominio

No inicio, nao sera necessario comprar dominio.

Podemos usar:

- O subdominio gratuito da Vercel
- O subdominio gratuito da Netlify
- O subdominio gratuito do Render

### Resultado esperado desta fase

- Nao sera necessario pagar hospedagem logo no inicio
- Nao sera necessario comprar dominio no inicio
- O sistema podera ser acessado por link publico
- O cliente podera testar a experiencia real
- O objetivo sera validar uso, interesse e potencial comercial

## 3. Limitacoes do plano gratuito

Hospedagem gratuita nao deve ser tratada como ambiente de producao real.

Principais limitacoes:

- Lentidao maior em alguns horarios
- Pausas por inatividade
- Limite de armazenamento e banco de dados
- Limite de trafego
- Menos recursos de seguranca
- Menor previsibilidade de desempenho
- Suporte reduzido ou inexistente
- Risco maior de instabilidade

Essas limitacoes sao aceitaveis quando o objetivo e:

- Apresentar o sistema
- Validar conceito
- Demonstrar fluxo
- Fazer testes com poucos usuarios

Nao sao aceitaveis para operacao fiscal critica, rotina financeira real ou armazenamento sensivel sem politica de backup e seguranca.

## 4. Fase piloto

### Proposta de piloto

- Duracao sugerida: 15 a 30 dias
- Quantidade reduzida de usuarios
- Dados ficticios ou dados controlados
- Sem emissao oficial de nota fiscal
- Sem responsabilidade fiscal automatica
- Uso como apoio de organizacao interna

### Funcionalidades da fase piloto

- Cadastro de clientes
- Cadastro de servicos
- Registro de notas simuladas
- Controle de status: pendente, paga e cancelada
- Dashboard gerencial
- Relatorios
- Exportacao PDF e CSV
- Impostos estimados

### Objetivo da fase piloto

Confirmar se a empresa percebe valor pratico em:

- Centralizar informacoes
- Reduzir controles manuais
- Melhorar visibilidade financeira
- Facilitar acompanhamento de vencimentos e notas

## 5. Frase comercial para apresentar ao cliente

> "Podemos comecar com uma versao piloto gratuita, sem custo inicial para voces. Essa primeira versao nao emite nota fiscal oficial ainda, mas ajuda a organizar clientes, servicos, notas lancadas, pagamentos, impostos estimados e relatorios. Se a empresa gostar e quiser usar de verdade no dia a dia, ai migramos para uma hospedagem profissional, com mais seguranca, backup, dominio proprio e possibilidade de integracao fiscal oficial."

## 6. Quando migrar para producao

A migracao para um ambiente profissional deve acontecer quando pelo menos parte destes sinais aparecer:

- O cliente decidir usar o sistema no dia a dia
- Houver dados reais de clientes
- Houver documentos fiscais relevantes no fluxo
- Mais pessoas passarem a acessar o sistema
- O negocio precisar de estabilidade maior
- Passar a ser necessario backup regular
- Seguranca, auditoria e suporte se tornarem prioridade

Em outras palavras, o ambiente gratuito e bom para provar valor. Quando o sistema passa a fazer parte da operacao, ele precisa subir de nivel.

## 7. Custos futuros sugeridos

Os valores abaixo sao estimativas de mercado para inicio de operacao profissional. Nao sao obrigatorios nem fixos.

- Dominio proprio: custo anual de faixa basica a intermediaria, conforme a extensao escolhida
- Hospedagem profissional e banco: aproximadamente R$ 50 a R$ 200 por mes no inicio
- Manutencao evolutiva e suporte: aproximadamente R$ 100 a R$ 500 por mes
- Implantacao e configuracao inicial: aproximadamente R$ 800 a R$ 3.000, dependendo do porte e da complexidade do cliente

Esses custos podem crescer conforme:

- Numero de usuarios
- Volume de dados
- Necessidade de backup
- Requisitos de seguranca
- Integracoes externas
- Suporte operacional

## 8. Cuidados importantes

- O MVP nao deve prometer emissao fiscal oficial
- O calculo de imposto deve aparecer como estimativa
- O cliente deve validar regras fiscais com contador
- Dados reais exigem protecao adequada e rotina de backup
- Ambiente de producao precisa de contrato, termos de uso e politica de privacidade
- Integracao com nota fiscal oficial deve ser tratada em fase separada
- Qualquer automacao fiscal futura deve ser homologada com apoio contabil e tecnico

## 9. Plano tecnico de deploy MVP

Passo a passo sugerido:

1. Criar repositorio do projeto no GitHub
2. Separar claramente frontend e backend
3. Configurar variaveis de ambiente do backend
4. Publicar o frontend na Vercel, Netlify ou Render Static Site
5. Publicar o backend Node.js no Render
6. Criar um banco gratuito no Supabase, Render PostgreSQL ou alternativa equivalente
7. Adaptar a conexao do backend caso a plataforma escolhida nao use MySQL
8. Configurar a conexao do backend com o banco publicado
9. Testar login, clientes, notas, relatorios e dashboard
10. Validar o fluxo com dados de demonstracao
11. Enviar o link para o cliente testar
12. Coletar feedback e registrar pontos de melhoria

## 10. Plano de evolucao

### Fase 1: Prototipo local

- Sistema rodando no VS Code
- Banco local
- Dados ficticios
- Validacao tecnica inicial

### Fase 2: MVP online gratuito

- Link publico
- Ambiente de teste
- Poucos usuarios
- Validacao com cliente

### Fase 3: Piloto comercial

- Ajustes com feedback real
- Melhorias no layout
- Relatorios mais fortes
- Fluxos mais proximos da operacao

### Fase 4: Producao profissional

- Hospedagem paga
- Banco gerenciado
- Backup
- Dominio proprio
- Monitoramento
- Seguranca reforcada
- Contrato e suporte

### Fase 5: Integracao fiscal oficial

- Validacao de regras com contador
- Integracao com prefeitura, SEFAZ ou API fiscal
- Uso de certificado digital quando necessario
- Emissao oficial de NFS-e e NF-e
- Auditoria de fluxo fiscal e governanca

## Fechamento estrategico

O caminho mais realista para o FiscalFlow e simples:

- Primeiro provar valor com um MVP piloto barato ou gratuito
- Depois validar interesse real de uso
- Em seguida migrar para ambiente profissional
- Somente depois investir em integracao fiscal oficial

Essa abordagem reduz risco, acelera demonstracao comercial e evita gastar com infraestrutura antes de confirmar que o sistema faz sentido para o cliente.
