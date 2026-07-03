const { query } = require("../db");

async function listServicos(req, res) {
  const search = `%${req.query.search || ""}%`;

  try {
    const rows = await query(
      `SELECT id, nome, descricao, categoria, valor_padrao, tipo, created_at
       FROM servicos
       WHERE nome LIKE ? OR categoria LIKE ? OR descricao LIKE ?
       ORDER BY nome ASC`,
      [search, search, search]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar servicos/produtos.", details: error.message });
  }
}

async function getServico(req, res) {
  try {
    const rows = await query("SELECT * FROM servicos WHERE id = ?", [req.params.id]);

    if (!rows.length) {
      return res.status(404).json({ message: "Item nao encontrado." });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar item.", details: error.message });
  }
}

async function createServico(req, res) {
  const { nome, descricao, categoria, valor_padrao, tipo } = req.body;

  if (!nome || !categoria || !tipo || valor_padrao === undefined) {
    return res.status(400).json({ message: "Preencha nome, categoria, tipo e valor padrao." });
  }

  try {
    const result = await query(
      `INSERT INTO servicos (nome, descricao, categoria, valor_padrao, tipo)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, descricao || null, categoria, valor_padrao, tipo]
    );

    res.status(201).json({ id: result.insertId, message: "Item cadastrado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao cadastrar item.", details: error.message });
  }
}

async function updateServico(req, res) {
  const { nome, descricao, categoria, valor_padrao, tipo } = req.body;

  try {
    const result = await query(
      `UPDATE servicos
       SET nome = ?, descricao = ?, categoria = ?, valor_padrao = ?, tipo = ?
       WHERE id = ?`,
      [nome, descricao || null, categoria, valor_padrao, tipo, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Item nao encontrado." });
    }

    res.json({ message: "Item atualizado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar item.", details: error.message });
  }
}

async function deleteServico(req, res) {
  try {
    const result = await query("DELETE FROM servicos WHERE id = ?", [req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Item nao encontrado." });
    }

    res.json({ message: "Item excluido com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao excluir item. Verifique se existem notas vinculadas.", details: error.message });
  }
}

module.exports = {
  listServicos,
  getServico,
  createServico,
  updateServico,
  deleteServico
};
