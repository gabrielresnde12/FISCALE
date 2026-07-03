const { query } = require("../db");
const { hashPassword } = require("../auth/passwords");

async function listUsuarios(req, res) {
  const search = `%${req.query.search || ""}%`;

  try {
    const rows = await query(
      `SELECT id, nome, email, nivel, status, created_at
       FROM usuarios
       WHERE nome LIKE ? OR email LIKE ?
       ORDER BY nome ASC`,
      [search, search]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar usuarios.", details: error.message });
  }
}

async function getUsuario(req, res) {
  try {
    const rows = await query("SELECT id, nome, email, nivel, status FROM usuarios WHERE id = ?", [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar usuario.", details: error.message });
  }
}

async function createUsuario(req, res) {
  const { nome, email, senha, nivel, status } = req.body;

  if (!nome || !email || !senha || !nivel) {
    return res.status(400).json({ message: "Preencha nome, e-mail, senha e nivel de acesso." });
  }

  try {
    const result = await query(
      `INSERT INTO usuarios (nome, email, senha, nivel, status)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, email, hashPassword(senha), nivel, status || "ativo"]
    );

    res.status(201).json({ id: result.insertId, message: "Usuario cadastrado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao cadastrar usuario.", details: error.message });
  }
}

async function updateUsuario(req, res) {
  const { nome, email, senha, nivel, status } = req.body;

  try {
    let sql = `UPDATE usuarios SET nome = ?, email = ?, nivel = ?, status = ?`;
    const params = [nome, email, nivel, status || "ativo"];

    if (senha) {
      sql += ", senha = ?";
      params.push(hashPassword(senha));
    }

    sql += " WHERE id = ?";
    params.push(req.params.id);

    const result = await query(sql, params);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    res.json({ message: "Usuario atualizado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar usuario.", details: error.message });
  }
}

async function deleteUsuario(req, res) {
  try {
    const result = await query("DELETE FROM usuarios WHERE id = ?", [req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    res.json({ message: "Usuario excluido com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao excluir usuario.", details: error.message });
  }
}

module.exports = {
  listUsuarios,
  getUsuario,
  createUsuario,
  updateUsuario,
  deleteUsuario
};
