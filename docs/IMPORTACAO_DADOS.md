# Importacao de Dados Antigos

O FiscalFlow ja tem uma primeira area para importar clientes antigos por CSV. Essa e a forma mais simples para empresas que hoje usam planilhas ou exportacoes de outros sistemas.

## O que ja importa

- Clientes
- Nome/Razao Social
- CPF/CNPJ
- E-mail
- Telefone
- Endereco
- Tipo: pessoa fisica ou pessoa juridica

## Onde importar

1. Entrar no sistema como administrador, financeiro ou contador.
2. Abrir a pagina `Clientes`.
3. Clicar em `Importar CSV`.
4. Baixar o modelo se precisar.
5. Selecionar o arquivo CSV antigo.
6. Marcar se deseja atualizar clientes existentes pelo CPF/CNPJ.
7. Clicar em `Importar`.

## Modelo de colunas

Use este cabecalho:

```csv
nome_razao_social;cpf_cnpj;email;telefone;endereco;tipo
```

Exemplo:

```csv
nome_razao_social;cpf_cnpj;email;telefone;endereco;tipo
Empresa Exemplo Ltda;11.222.333/0001-44;financeiro@empresaexemplo.com;(11) 99999-0000;Rua Exemplo, 100 - Sao Paulo/SP;pessoa_juridica
Maria Cliente;123.456.789-10;maria@email.com;(21) 98888-1111;Av. Central, 55 - Rio de Janeiro/RJ;pessoa_fisica
```

## Nomes alternativos aceitos

O importador tambem entende alguns nomes comuns de planilha:

- `nome`, `razao_social` ou `cliente`
- `documento`, `cpf` ou `cnpj`
- `e_mail`
- `celular` ou `fone`
- `endereco_completo` ou `logradouro`
- `pessoa` ou `tipo_pessoa`

## Regras

- Nome/Razao Social e CPF/CNPJ sao obrigatorios.
- Se o CPF/CNPJ ja existir, o sistema ignora por padrao.
- Se a opcao de atualizar existentes estiver marcada, o sistema atualiza o cliente encontrado pelo CPF/CNPJ.
- O tipo padrao, quando nao informado, e `pessoa_juridica`.

## Quando o cliente mandar uma pasta de arquivos

Quando houver uma pasta real com planilhas antigas, o proximo passo e mapear os arquivos:

- Quais arquivos existem
- Quais abas existem em cada planilha
- Quais colunas representam clientes, notas, servicos e pagamentos
- Se existem dados duplicados
- Se CPF/CNPJ esta padronizado

Depois desse mapeamento, o importador pode evoluir para:

- Importar servicos/produtos
- Importar notas antigas simuladas
- Importar status de pagamento
- Importar impostos estimados
- Gerar relatorio de inconsistencias
