const { query } = require("../db");

async function listImpostos(req, res) {
  try {
    const rows = await query(
      `SELECT *
       FROM impostos
       ORDER BY competencia DESC, data_vencimento ASC`
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar impostos.", details: error.message });
  }
}

async function getImposto(req, res) {
  try {
    const rows = await query("SELECT * FROM impostos WHERE id = ?", [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ message: "Registro fiscal nao encontrado." });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar imposto.", details: error.message });
  }
}

async function createImposto(req, res) {
  const {
    competencia,
    regime_tributario,
    valor_faturado_mes,
    percentual_estimado,
    valor_estimado_imposto,
    data_vencimento,
    status,
    observacao
  } = req.body;

  if (!competencia || !regime_tributario || !valor_faturado_mes || !percentual_estimado || !data_vencimento || !status) {
    return res.status(400).json({ message: "Preencha competencia, regime, valores, vencimento e status." });
  }

  try {
    const estimatedValue = valor_estimado_imposto || (Number(valor_faturado_mes) * Number(percentual_estimado)) / 100;
    const result = await query(
      `INSERT INTO impostos
       (competencia, regime_tributario, valor_faturado_mes, percentual_estimado, valor_estimado_imposto, data_vencimento, status, observacao)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        competencia,
        regime_tributario,
        valor_faturado_mes,
        percentual_estimado,
        estimatedValue,
        data_vencimento,
        status,
        observacao || null
      ]
    );

    res.status(201).json({ id: result.insertId, message: "Imposto estimado cadastrado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao cadastrar imposto.", details: error.message });
  }
}

async function updateImposto(req, res) {
  const {
    competencia,
    regime_tributario,
    valor_faturado_mes,
    percentual_estimado,
    valor_estimado_imposto,
    data_vencimento,
    status,
    observacao
  } = req.body;

  try {
    const result = await query(
      `UPDATE impostos
       SET competencia = ?, regime_tributario = ?, valor_faturado_mes = ?, percentual_estimado = ?,
           valor_estimado_imposto = ?, data_vencimento = ?, status = ?, observacao = ?
       WHERE id = ?`,
      [
        competencia,
        regime_tributario,
        valor_faturado_mes,
        percentual_estimado,
        valor_estimado_imposto || (Number(valor_faturado_mes) * Number(percentual_estimado)) / 100,
        data_vencimento,
        status,
        observacao || null,
        req.params.id
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Registro fiscal nao encontrado." });
    }

    res.json({ message: "Imposto atualizado com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar imposto.", details: error.message });
  }
}

async function deleteImposto(req, res) {
  try {
    const result = await query("DELETE FROM impostos WHERE id = ?", [req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Registro fiscal nao encontrado." });
    }

    res.json({ message: "Registro fiscal excluido com sucesso." });
  } catch (error) {
    res.status(500).json({ message: "Erro ao excluir imposto.", details: error.message });
  }
}

module.exports = {
  listImpostos,
  getImposto,
  createImposto,
  updateImposto,
  deleteImposto
};
