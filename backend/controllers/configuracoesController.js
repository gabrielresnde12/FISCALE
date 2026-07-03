const { query } = require("../db");

async function getConfiguracoes(req, res) {
  try {
    const rows = await query("SELECT * FROM configuracoes ORDER BY id ASC LIMIT 1");
    res.json(rows[0] || null);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar configuracoes.", details: error.message });
  }
}

async function updateConfiguracoes(req, res) {
  const {
    nome_empresa,
    cnpj,
    logo_url,
    regime_tributario,
    email_contato,
    contador_nome,
    contador_email,
    contador_telefone,
    percentual_padrao_imposto
  } = req.body;

  try {
    const rows = await query("SELECT id FROM configuracoes ORDER BY id ASC LIMIT 1");

    if (!rows.length) {
      await query(
        `INSERT INTO configuracoes
         (nome_empresa, cnpj, logo_url, regime_tributario, email_contato, contador_nome, contador_email, contador_telefone, percentual_padrao_imposto)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nome_empresa,
          cnpj,
          logo_url || null,
          regime_tributario,
          email_contato,
          contador_nome || null,
          contador_email || null,
          contador_telefone || null,
          percentual_padrao_imposto || 0
        ]
      );
    } else {
      await query(
        `UPDATE configuracoes
         SET nome_empresa = ?, cnpj = ?, logo_url = ?, regime_tributario = ?, email_contato = ?,
             contador_nome = ?, contador_email = ?, contador_telefone = ?, percentual_padrao_imposto = ?
         WHERE id = ?`,
        [
          nome_empresa,
          cnpj,
          logo_url || null,
          regime_tributario,
          email_contato,
          contador_nome || null,
          contador_email || null,
          contador_telefone || null,
          percentual_padrao_imposto || 0,
          rows[0].id
        ]
      );
    }

    res.json({ message: "Configuracoes salvas com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao salvar configuracoes.", details: error.message });
  }
}

module.exports = {
  getConfiguracoes,
  updateConfiguracoes
};
