const { query } = require("../db");
const { parseCsv } = require("../utils/csv");

function normalizeTipo(value) {
  const text = String(value || "").trim().toLowerCase();

  if (["pf", "fisica", "pessoa fisica", "pessoa_fisica"].includes(text)) {
    return "pessoa_fisica";
  }

  if (["pj", "juridica", "pessoa juridica", "pessoa_juridica"].includes(text)) {
    return "pessoa_juridica";
  }

  return "pessoa_juridica";
}

function firstValue(row, keys) {
  for (const key of keys) {
    if (row[key]) {
      return String(row[key]).trim();
    }
  }

  return "";
}

async function listClientes(req, res) {
  const search = `%${req.query.search || ""}%`;

  try {
    const rows = await query(
      `SELECT id, nome_razao_social, cpf_cnpj, email, telefone, endereco, tipo, created_at
       FROM clientes
       WHERE nome_razao_social LIKE ? OR cpf_cnpj LIKE ? OR email LIKE ?
       ORDER BY nome_razao_social ASC`,
      [search, search, search]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar clientes.", details: error.message });
  }
}

async function getCliente(req, res) {
  try {
    const rows = await query("SELECT * FROM clientes WHERE id = ?", [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ message: "Cliente nao encontrado." });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar cliente.", details: error.message });
  }
}

async function createCliente(req, res) {
  const { nome_razao_social, cpf_cnpj, email, telefone, endereco, tipo } = req.body;

  if (!nome_razao_social || !cpf_cnpj || !tipo) {
    return res.status(400).json({ message: "Preencha nome/razao social, CPF/CNPJ e tipo." });
  }

  try {
    const result = await query(
      `INSERT INTO clientes (nome_razao_social, cpf_cnpj, email, telefone, endereco, tipo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nome_razao_social, cpf_cnpj, email || null, telefone || null, endereco || null, tipo]
    );

    res.status(201).json({ id: result.insertId, message: "Cliente cadastrado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao cadastrar cliente.", details: error.message });
  }
}

async function updateCliente(req, res) {
  const { nome_razao_social, cpf_cnpj, email, telefone, endereco, tipo } = req.body;

  try {
    const result = await query(
      `UPDATE clientes
       SET nome_razao_social = ?, cpf_cnpj = ?, email = ?, telefone = ?, endereco = ?, tipo = ?
       WHERE id = ?`,
      [nome_razao_social, cpf_cnpj, email || null, telefone || null, endereco || null, tipo, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Cliente nao encontrado." });
    }

    res.json({ message: "Cliente atualizado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar cliente.", details: error.message });
  }
}

async function deleteCliente(req, res) {
  try {
    const result = await query("DELETE FROM clientes WHERE id = ?", [req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Cliente nao encontrado." });
    }

    res.json({ message: "Cliente excluido com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao excluir cliente. Verifique se existe nota vinculada.", details: error.message });
  }
}

async function importClientes(req, res) {
  const { csv, atualizar_existentes } = req.body;

  if (!csv) {
    return res.status(400).json({ message: "Envie um arquivo CSV para importar." });
  }

  const rows = parseCsv(csv);
  const summary = {
    total: rows.length,
    criados: 0,
    atualizados: 0,
    ignorados: 0,
    erros: []
  };

  for (const row of rows) {
    const cliente = {
      nome_razao_social: firstValue(row, ["nome_razao_social", "nome", "razao_social", "cliente"]),
      cpf_cnpj: firstValue(row, ["cpf_cnpj", "cpf", "cnpj", "documento"]),
      email: firstValue(row, ["email", "e_mail"]),
      telefone: firstValue(row, ["telefone", "celular", "fone"]),
      endereco: firstValue(row, ["endereco", "endereco_completo", "logradouro"]),
      tipo: normalizeTipo(firstValue(row, ["tipo", "pessoa", "tipo_pessoa"]))
    };

    if (!cliente.nome_razao_social || !cliente.cpf_cnpj) {
      summary.ignorados += 1;
      summary.erros.push(`Linha ${row.__line}: nome/razao social e CPF/CNPJ sao obrigatorios.`);
      continue;
    }

    try {
      const existing = await query("SELECT id FROM clientes WHERE cpf_cnpj = ? LIMIT 1", [cliente.cpf_cnpj]);

      if (existing.length && String(atualizar_existentes) === "true") {
        await query(
          `UPDATE clientes
           SET nome_razao_social = ?, email = ?, telefone = ?, endereco = ?, tipo = ?
           WHERE id = ?`,
          [
            cliente.nome_razao_social,
            cliente.email || null,
            cliente.telefone || null,
            cliente.endereco || null,
            cliente.tipo,
            existing[0].id
          ]
        );
        summary.atualizados += 1;
        continue;
      }

      if (existing.length) {
        summary.ignorados += 1;
        summary.erros.push(`Linha ${row.__line}: cliente ja existe (${cliente.cpf_cnpj}).`);
        continue;
      }

      await query(
        `INSERT INTO clientes (nome_razao_social, cpf_cnpj, email, telefone, endereco, tipo)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          cliente.nome_razao_social,
          cliente.cpf_cnpj,
          cliente.email || null,
          cliente.telefone || null,
          cliente.endereco || null,
          cliente.tipo
        ]
      );
      summary.criados += 1;
    } catch (error) {
      summary.ignorados += 1;
      summary.erros.push(`Linha ${row.__line}: ${error.message}`);
    }
  }

  res.json({
    message: "Importacao concluida.",
    summary
  });
}

module.exports = {
  listClientes,
  getCliente,
  createCliente,
  updateCliente,
  deleteCliente,
  importClientes
};
