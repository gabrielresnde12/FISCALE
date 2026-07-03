const PDFDocument = require("pdfkit");
const { query } = require("../db");

function buildNotaNumber() {
  return `FF-${Date.now().toString().slice(-8)}`;
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  if (value instanceof Date) {
    return value.toISOString().split("T")[0];
  }

  return String(value).slice(0, 10);
}

async function listNotas(req, res) {
  const { clienteId, status, mes, search } = req.query;
  const filters = [];
  const params = [];

  if (clienteId) {
    filters.push("n.cliente_id = ?");
    params.push(clienteId);
  }

  if (status) {
    filters.push("n.status = ?");
    params.push(status);
  }

  if (mes) {
    filters.push("DATE_FORMAT(n.data_emissao, '%Y-%m') = ?");
    params.push(mes);
  }

  if (search) {
    filters.push("(n.numero LIKE ? OR c.nome_razao_social LIKE ? OR n.descricao LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  try {
    const rows = await query(
      `SELECT n.*, c.nome_razao_social AS cliente_nome, s.nome AS servico_nome
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       LEFT JOIN servicos s ON s.id = n.servico_id
       ${whereClause}
       ORDER BY n.data_emissao DESC, n.id DESC`,
      params
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar notas.", details: error.message });
  }
}

async function getNota(req, res) {
  try {
    const rows = await query(
      `SELECT n.*, c.nome_razao_social AS cliente_nome, c.cpf_cnpj, c.email, c.telefone, c.endereco,
              s.nome AS servico_nome, s.categoria, s.tipo AS servico_tipo
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       LEFT JOIN servicos s ON s.id = n.servico_id
       WHERE n.id = ?`,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Nota nao encontrada." });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar nota.", details: error.message });
  }
}

async function createNota(req, res) {
  const {
    cliente_id,
    servico_id,
    valor,
    data_emissao,
    vencimento,
    descricao,
    status,
    forma_pagamento,
    observacoes
  } = req.body;

  if (!cliente_id || !valor || !data_emissao || !descricao || !status) {
    return res.status(400).json({ message: "Preencha cliente, valor, data, descricao e status." });
  }

  try {
    const result = await query(
      `INSERT INTO notas
       (numero, cliente_id, servico_id, valor, data_emissao, vencimento, descricao, status, forma_pagamento, observacoes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        buildNotaNumber(),
        cliente_id,
        servico_id || null,
        valor,
        data_emissao,
        vencimento || null,
        descricao,
        status,
        forma_pagamento || null,
        observacoes || null,
        req.user.id
      ]
    );

    res.status(201).json({ id: result.insertId, message: "Nota registrada com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao registrar nota.", details: error.message });
  }
}

async function updateNota(req, res) {
  const {
    cliente_id,
    servico_id,
    valor,
    data_emissao,
    vencimento,
    descricao,
    status,
    forma_pagamento,
    observacoes
  } = req.body;

  try {
    const result = await query(
      `UPDATE notas
       SET cliente_id = ?, servico_id = ?, valor = ?, data_emissao = ?, vencimento = ?,
           descricao = ?, status = ?, forma_pagamento = ?, observacoes = ?
       WHERE id = ?`,
      [
        cliente_id,
        servico_id || null,
        valor,
        data_emissao,
        vencimento || null,
        descricao,
        status,
        forma_pagamento || null,
        observacoes || null,
        req.params.id
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Nota nao encontrada." });
    }

    res.json({ message: "Nota atualizada com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar nota.", details: error.message });
  }
}

async function deleteNota(req, res) {
  try {
    const result = await query("DELETE FROM notas WHERE id = ?", [req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Nota nao encontrada." });
    }

    res.json({ message: "Nota excluida com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao excluir nota.", details: error.message });
  }
}

async function updateNotaStatus(req, res) {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Informe o novo status da nota." });
  }

  try {
    const result = await query("UPDATE notas SET status = ? WHERE id = ?", [status, req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Nota nao encontrada." });
    }

    res.json({ message: "Status da nota atualizado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar status da nota.", details: error.message });
  }
}

async function generateNotaPdf(req, res) {
  try {
    // Buscamos a nota junto com cliente e servico para montar um documento completo em uma unica consulta.
    const rows = await query(
      `SELECT n.*, c.nome_razao_social AS cliente_nome, c.cpf_cnpj, c.email, c.telefone, c.endereco,
              s.nome AS servico_nome
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       LEFT JOIN servicos s ON s.id = n.servico_id
       WHERE n.id = ?`,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Nota nao encontrada." });
    }

    const nota = rows[0];
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    // "attachment" instrui o navegador a tratar a resposta como download de arquivo.
    res.setHeader("Content-Disposition", `attachment; filename=nota-${nota.numero}.pdf`);

    // O PDFKit escreve o documento em fluxo; aqui ligamos esse fluxo direto na resposta HTTP.
    doc.pipe(res);

    doc.fontSize(22).fillColor("#102a43").text("FiscalFlow", { align: "left" });
    doc.fontSize(11).fillColor("#52606d").text("Nota fiscal simulada para demonstracao comercial", { align: "left" });
    doc.moveDown();

    doc.fontSize(16).fillColor("#0f172a").text(`Nota ${nota.numero}`);
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor("#334e68");
    doc.text(`Cliente: ${nota.cliente_nome}`);
    doc.text(`Documento: ${nota.cpf_cnpj}`);
    doc.text(`E-mail: ${nota.email || "-"}`);
    doc.text(`Telefone: ${nota.telefone || "-"}`);
    doc.text(`Endereco: ${nota.endereco || "-"}`);
    doc.moveDown();

    doc.fontSize(12).fillColor("#0f172a").text("Detalhes do lancamento");
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor("#334e68");
    doc.text(`Servico/Produto: ${nota.servico_nome || "-"}`);
    doc.text(`Descricao: ${nota.descricao}`);
    doc.text(`Data de emissao: ${formatDate(nota.data_emissao)}`);
    doc.text(`Vencimento: ${formatDate(nota.vencimento)}`);
    doc.text(`Status: ${nota.status}`);
    doc.text(`Forma de pagamento: ${nota.forma_pagamento || "-"}`);
    doc.text(`Observacoes: ${nota.observacoes || "-"}`);
    doc.moveDown();

    doc.fontSize(18).fillColor("#f97316").text(`Valor total: R$ ${Number(nota.valor).toFixed(2)}`);
    doc.moveDown();
    doc.fontSize(10).fillColor("#7b8794").text(
      "Este documento e uma simulacao para fins de apresentacao do MVP FiscalFlow. A emissao fiscal oficial deve ser integrada futuramente com os orgaos competentes."
    );

    doc.end();
  } catch (error) {
    res.status(500).json({ message: "Erro ao gerar PDF da nota.", details: error.message });
  }
}

module.exports = {
  listNotas,
  getNota,
  createNota,
  updateNota,
  deleteNota,
  updateNotaStatus,
  generateNotaPdf
};
