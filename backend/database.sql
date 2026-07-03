CREATE DATABASE IF NOT EXISTS fiscalflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fiscalflow;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS impostos;
DROP TABLE IF EXISTS notas;
DROP TABLE IF EXISTS servicos;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS configuracoes;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  nivel ENUM('administrador', 'financeiro', 'contador', 'funcionario') NOT NULL,
  status ENUM('ativo', 'inativo') NOT NULL DEFAULT 'ativo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_razao_social VARCHAR(180) NOT NULL,
  cpf_cnpj VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(150),
  telefone VARCHAR(30),
  endereco VARCHAR(255),
  tipo ENUM('pessoa_fisica', 'pessoa_juridica') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE servicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(160) NOT NULL,
  descricao TEXT,
  categoria VARCHAR(100) NOT NULL,
  valor_padrao DECIMAL(12, 2) NOT NULL DEFAULT 0,
  tipo ENUM('servico', 'produto') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE configuracoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_empresa VARCHAR(180) NOT NULL,
  cnpj VARCHAR(20) NOT NULL,
  logo_url VARCHAR(255),
  regime_tributario ENUM('MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real') NOT NULL,
  email_contato VARCHAR(150) NOT NULL,
  contador_nome VARCHAR(120),
  contador_email VARCHAR(150),
  contador_telefone VARCHAR(30),
  percentual_padrao_imposto DECIMAL(5, 2) NOT NULL DEFAULT 6.00,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE notas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(30) NOT NULL UNIQUE,
  cliente_id INT NOT NULL,
  servico_id INT,
  valor DECIMAL(12, 2) NOT NULL,
  data_emissao DATE NOT NULL,
  vencimento DATE,
  descricao TEXT NOT NULL,
  status ENUM('pendente', 'emitida', 'paga', 'cancelada') NOT NULL DEFAULT 'pendente',
  forma_pagamento VARCHAR(60),
  observacoes TEXT,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notas_cliente FOREIGN KEY (cliente_id) REFERENCES clientes (id),
  CONSTRAINT fk_notas_servico FOREIGN KEY (servico_id) REFERENCES servicos (id),
  CONSTRAINT fk_notas_usuario FOREIGN KEY (created_by) REFERENCES usuarios (id)
);

CREATE TABLE impostos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  competencia VARCHAR(7) NOT NULL,
  regime_tributario ENUM('MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real') NOT NULL,
  valor_faturado_mes DECIMAL(12, 2) NOT NULL,
  percentual_estimado DECIMAL(5, 2) NOT NULL,
  valor_estimado_imposto DECIMAL(12, 2) NOT NULL,
  data_vencimento DATE NOT NULL,
  status ENUM('em_aberto', 'pago', 'atrasado') NOT NULL DEFAULT 'em_aberto',
  observacao TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO usuarios (nome, email, senha, nivel, status) VALUES
('Marina Lopes', 'admin@fiscalflow.com', '123456', 'administrador', 'ativo'),
('Caio Martins', 'financeiro@fiscalflow.com', '123456', 'financeiro', 'ativo'),
('Paula Rocha', 'contador@fiscalflow.com', '123456', 'contador', 'ativo'),
('Lucas Andrade', 'funcionario@fiscalflow.com', '123456', 'funcionario', 'ativo');

INSERT INTO clientes (nome_razao_social, cpf_cnpj, email, telefone, endereco, tipo) VALUES
('Alfa Tech Solucoes Ltda', '12.345.678/0001-90', 'financeiro@alfatech.com', '(11) 3333-1010', 'Av. Paulista, 1200 - Sao Paulo/SP', 'pessoa_juridica'),
('Studio Aurora Design', '98.765.432/0001-55', 'contato@studioaurora.com', '(21) 99888-4411', 'Rua das Palmeiras, 44 - Rio de Janeiro/RJ', 'pessoa_juridica'),
('Pedro Henrique Silva', '123.456.789-00', 'pedro@cliente.com', '(31) 99123-8080', 'Rua Joao Pessoa, 88 - Belo Horizonte/MG', 'pessoa_fisica'),
('Mercado Vista Sul', '45.678.901/0001-10', 'compras@vistasul.com', '(41) 3344-2222', 'Av. Sete de Setembro, 780 - Curitiba/PR', 'pessoa_juridica'),
('Clinica Viva Bem', '55.123.456/0001-02', 'financeiro@vivabem.com', '(85) 3456-8888', 'Rua do Centro, 215 - Fortaleza/CE', 'pessoa_juridica');

INSERT INTO servicos (nome, descricao, categoria, valor_padrao, tipo) VALUES
('Consultoria Fiscal Mensal', 'Acompanhamento mensal e organizacao fiscal.', 'Consultoria', 1800.00, 'servico'),
('Emissao de Nota Assistida', 'Apoio operacional para lancamentos e controles.', 'Operacional', 650.00, 'servico'),
('Kit de Organizacao Financeira', 'Planilhas, templates e material de apoio para controles.', 'Produto Digital', 290.00, 'produto'),
('Cadastro Inicial de Clientes', 'Estruturacao cadastral e higienizacao de base.', 'Implantacao', 1200.00, 'servico'),
('Treinamento de Equipe', 'Capacitacao para uso do fluxo interno e rotina fiscal.', 'Educacao', 950.00, 'servico');

INSERT INTO configuracoes
(nome_empresa, cnpj, logo_url, regime_tributario, email_contato, contador_nome, contador_email, contador_telefone, percentual_padrao_imposto)
VALUES
('FiscalFlow Demonstracao', '22.334.556/0001-77', '', 'Simples Nacional', 'contato@fiscalflow.com', 'Paula Rocha', 'contador@fiscalflow.com', '(11) 98888-7777', 6.50);

INSERT INTO notas
(numero, cliente_id, servico_id, valor, data_emissao, vencimento, descricao, status, forma_pagamento, observacoes, created_by)
VALUES
('FF-240101', 1, 1, 1800.00, '2026-01-08', '2026-01-18', 'Consultoria fiscal do mes de janeiro.', 'paga', 'PIX', 'Pagamento confirmado no prazo.', 1),
('FF-240102', 2, 4, 1200.00, '2026-01-15', '2026-01-25', 'Implantacao inicial e organizacao cadastral.', 'paga', 'Boleto', 'Projeto entregue.', 1),
('FF-240103', 3, 3, 290.00, '2026-02-05', '2026-02-15', 'Venda de kit de organizacao financeira.', 'paga', 'Cartao', '', 2),
('FF-240104', 4, 2, 650.00, '2026-02-12', '2026-02-22', 'Apoio operacional para emissao assistida.', 'paga', 'PIX', '', 2),
('FF-240105', 5, 1, 1800.00, '2026-03-03', '2026-03-13', 'Consultoria fiscal recorrente.', 'paga', 'Transferencia', '', 3),
('FF-240106', 1, 5, 950.00, '2026-03-19', '2026-03-29', 'Treinamento da equipe financeira.', 'emitida', 'Boleto', 'Aguardando liquidacao.', 3),
('FF-240107', 2, 2, 650.00, '2026-04-02', '2026-04-12', 'Lote de lancamentos do mes.', 'pendente', 'PIX', 'Cliente solicitou ajuste na descricao.', 2),
('FF-240108', 4, 1, 1800.00, '2026-04-18', '2026-04-28', 'Consultoria fiscal mensal.', 'paga', 'PIX', '', 1),
('FF-240109', 5, 4, 1200.00, '2026-04-25', '2026-05-05', 'Onboarding da operacao fiscal.', 'cancelada', 'Boleto', 'Servico reagendado.', 1),
('FF-240110', 3, 2, 650.00, '2026-05-02', '2026-05-12', 'Apoio para emissao e conferencia de notas.', 'emitida', 'Cartao', '', 4),
('FF-240111', 1, 1, 1800.00, '2026-05-04', '2026-05-14', 'Consultoria fiscal mensal e fechamento.', 'pendente', 'Transferencia', 'Cliente pediu segunda via.', 1),
('FF-240112', 2, 5, 950.00, '2026-05-06', '2026-05-16', 'Treinamento de equipe comercial.', 'paga', 'PIX', '', 3);

INSERT INTO impostos
(competencia, regime_tributario, valor_faturado_mes, percentual_estimado, valor_estimado_imposto, data_vencimento, status, observacao)
VALUES
('2026-01', 'Simples Nacional', 3000.00, 6.50, 195.00, '2026-02-20', 'pago', 'Conferencia final realizada pelo contador.'),
('2026-02', 'Simples Nacional', 940.00, 6.50, 61.10, '2026-03-20', 'pago', 'Valor recolhido.'),
('2026-03', 'Simples Nacional', 2750.00, 6.50, 178.75, '2026-04-20', 'pago', 'Competencia encerrada.'),
('2026-04', 'Simples Nacional', 3650.00, 6.50, 237.25, '2026-05-20', 'em_aberto', 'Aguardando fechamento oficial.'),
('2026-05', 'Simples Nacional', 3400.00, 6.50, 221.00, '2026-06-20', 'em_aberto', 'Estimativa parcial para o mes corrente.'),
('2026-06', 'Simples Nacional', 4200.00, 6.50, 273.00, '2026-07-20', 'atrasado', 'Simulacao de alerta visual de atraso.');
