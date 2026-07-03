const { query } = require("../db");

function buildDateFilter(inicio, fim, columnName = "data_emissao") {
  const clauses = [];
  const params = [];

  if (inicio) {
    clauses.push(`${columnName} >= ?`);
    params.push(inicio);
  }

  if (fim) {
    clauses.push(`${columnName} <= ?`);
    params.push(fim);
  }

  return {
    sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    params
  };
}

async function getDashboard(req, res) {
  try {
    const [metricas] = await query(
      `SELECT
        COUNT(CASE WHEN DATE_FORMAT(data_emissao, '%Y-%m') = DATE_FORMAT(CURDATE(), '%Y-%m') THEN 1 END) AS notas_mes,
        COALESCE(SUM(CASE WHEN DATE_FORMAT(data_emissao, '%Y-%m') = DATE_FORMAT(CURDATE(), '%Y-%m') THEN valor END), 0) AS faturado_mes,
        COUNT(CASE WHEN status = 'pendente' THEN 1 END) AS notas_pendentes,
        COUNT(CASE WHEN status = 'paga' THEN 1 END) AS notas_pagas
      FROM notas`
    );

    const [clientes] = await query("SELECT COUNT(*) AS total FROM clientes");
    const [impostos] = await query(
      `SELECT COALESCE(SUM(valor_estimado_imposto), 0) AS total
       FROM impostos
       WHERE competencia = DATE_FORMAT(CURDATE(), '%Y-%m')`
    );

    const proximosVencimentos = await query(
      `SELECT n.id, n.numero, c.nome_razao_social AS cliente_nome, n.valor, n.vencimento, n.status
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       WHERE n.vencimento IS NOT NULL AND n.status IN ('pendente', 'emitida')
       ORDER BY n.vencimento ASC
       LIMIT 6`
    );

    const faturamentoMensal = await query(
      `SELECT DATE_FORMAT(data_emissao, '%Y-%m') AS mes, COALESCE(SUM(valor), 0) AS total
       FROM notas
       WHERE data_emissao >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
       GROUP BY DATE_FORMAT(data_emissao, '%Y-%m')
       ORDER BY mes ASC`
    );

    const notasPorStatus = await query(
      `SELECT status, COUNT(*) AS total
       FROM notas
       GROUP BY status`
    );

    const servicosMaisVendidos = await query(
      `SELECT COALESCE(s.nome, 'Lancamento avulso') AS nome, COUNT(*) AS total
       FROM notas n
       LEFT JOIN servicos s ON s.id = n.servico_id
       GROUP BY COALESCE(s.nome, 'Lancamento avulso')
       ORDER BY total DESC
       LIMIT 5`
    );

    const impostosPorMes = await query(
      `SELECT competencia AS mes, valor_estimado_imposto AS total
       FROM impostos
       ORDER BY competencia ASC`
    );

    res.json({
      metricas: {
        notasMes: Number(metricas.notas_mes || 0),
        faturadoMes: Number(metricas.faturado_mes || 0),
        impostosEstimados: Number(impostos.total || 0),
        clientesCadastrados: Number(clientes.total || 0),
        notasPendentes: Number(metricas.notas_pendentes || 0),
        notasPagas: Number(metricas.notas_pagas || 0),
        proximosVencimentos: proximosVencimentos.length
      },
      proximosVencimentos,
      faturamentoMensal,
      notasPorStatus,
      servicosMaisVendidos,
      impostosPorMes
    });
  } catch (error) {
    res.status(500).json({ message: "Erro ao gerar dashboard.", details: error.message });
  }
}

async function getRelatorios(req, res) {
  const { inicio, fim } = req.query;
  const notasFilter = buildDateFilter(inicio, fim);
  const impostosFilter = buildDateFilter(inicio, fim, "data_vencimento");

  try {
    const faturamentoPorPeriodo = await query(
      `SELECT DATE_FORMAT(data_emissao, '%Y-%m') AS periodo, SUM(valor) AS total
       FROM notas
       ${notasFilter.sql}
       GROUP BY DATE_FORMAT(data_emissao, '%Y-%m')
       ORDER BY periodo ASC`,
      notasFilter.params
    );

    const notasPorCliente = await query(
      `SELECT c.nome_razao_social AS cliente, COUNT(n.id) AS total_notas, COALESCE(SUM(n.valor), 0) AS total_faturado
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       ${notasFilter.sql}
       GROUP BY c.nome_razao_social
       ORDER BY total_faturado DESC`,
      notasFilter.params
    );

    const notasPorStatus = await query(
      `SELECT status, COUNT(*) AS total
       FROM notas
       ${notasFilter.sql}
       GROUP BY status`,
      notasFilter.params
    );

    const impostosEstimados = await query(
      `SELECT competencia, regime_tributario, valor_faturado_mes, percentual_estimado, valor_estimado_imposto, data_vencimento, status
       FROM impostos
       ${impostosFilter.sql}
       ORDER BY competencia DESC`,
      impostosFilter.params
    );

    const servicosMaisVendidos = await query(
      `SELECT COALESCE(s.nome, 'Lancamento avulso') AS nome, COUNT(n.id) AS quantidade, COALESCE(SUM(n.valor), 0) AS total
       FROM notas n
       LEFT JOIN servicos s ON s.id = n.servico_id
       ${notasFilter.sql}
       GROUP BY COALESCE(s.nome, 'Lancamento avulso')
       ORDER BY quantidade DESC
       LIMIT 10`,
      notasFilter.params
    );

    const clientesTop = await query(
      `SELECT c.nome_razao_social AS cliente, COALESCE(SUM(n.valor), 0) AS total
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       ${notasFilter.sql}
       GROUP BY c.nome_razao_social
       ORDER BY total DESC
       LIMIT 10`,
      notasFilter.params
    );

    const notasAtrasadasOuPendentes = await query(
      `SELECT n.numero, c.nome_razao_social AS cliente, n.valor, n.vencimento, n.status
       FROM notas n
       INNER JOIN clientes c ON c.id = n.cliente_id
       WHERE n.status IN ('pendente', 'emitida')
       ${inicio || fim ? `AND ${notasFilter.sql.replace("WHERE ", "")}` : ""}
       ORDER BY n.vencimento ASC`,
      notasFilter.params
    );

    res.json({
      filtros: { inicio: inicio || null, fim: fim || null },
      faturamentoPorPeriodo,
      notasPorCliente,
      notasPorStatus,
      impostosEstimados,
      servicosMaisVendidos,
      clientesTop,
      notasAtrasadasOuPendentes
    });
  } catch (error) {
    res.status(500).json({ message: "Erro ao gerar relatorios.", details: error.message });
  }
}

module.exports = {
  getDashboard,
  getRelatorios
};
