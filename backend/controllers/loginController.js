const { query } = require("../db");
const { hashPassword, needsPasswordUpgrade, verifyPassword } = require("../auth/passwords");
const { createToken } = require("../auth/tokens");

async function login(req, res) {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ message: "Informe e-mail e senha." });
  }

  try {
    const users = await query(
      "SELECT id, nome, email, senha, nivel, status FROM usuarios WHERE email = ? LIMIT 1",
      [email]
    );

    const user = users[0];

    if (!user || user.status !== "ativo" || !verifyPassword(senha, user.senha)) {
      return res.status(401).json({ message: "Credenciais invalidas." });
    }

    if (needsPasswordUpgrade(user.senha)) {
      await query("UPDATE usuarios SET senha = ? WHERE id = ?", [hashPassword(senha), user.id]);
    }

    return res.json({
      message: "Login realizado com sucesso.",
      token: createToken(user),
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        nivel: user.nivel
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Nao foi possivel realizar o login.", details: error.message });
  }
}

module.exports = {
  login
};
