const FiscalFlow = (() => {
  const authKey = "fiscalflow.auth";
  const pages = {
    dashboard: { title: "Dashboard", kicker: "Visao geral", icon: "layout-dashboard" },
    clientes: { title: "Clientes", kicker: "Cadastro e relacionamento", icon: "building-2" },
    servicos: { title: "Servicos/Produtos", kicker: "Catalogo comercial", icon: "package" },
    notas: { title: "Notas", kicker: "Lancamentos simulados", icon: "file-text" },
    impostos: { title: "Impostos", kicker: "Estimativas fiscais", icon: "calculator" },
    relatorios: { title: "Relatorios", kicker: "Analise e exportacao", icon: "bar-chart-3" },
    usuarios: { title: "Usuarios", kicker: "Acessos e permissoes", icon: "users" },
    configuracoes: { title: "Configuracoes", kicker: "Empresa e contador", icon: "settings" }
  };

  const state = {
    page: "",
    data: {},
    charts: []
  };

  function resolveApiBaseUrl() {
    const configuredUrl = String(window.FISCALFLOW_API_URL || "").replace(/\/$/, "");

    if (configuredUrl) {
      return configuredUrl;
    }

    const isFile = window.location.protocol === "file:";
    const isLocalHost = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
    const isBackendPort = window.location.port === "3000";

    if (isFile || (isLocalHost && !isBackendPort)) {
      return "http://localhost:3000";
    }

    return "";
  }

  const apiBaseUrl = resolveApiBaseUrl();

  function apiUrl(path) {
    return `${apiBaseUrl}${path}`;
  }

  function getAuth() {
    try {
      return JSON.parse(localStorage.getItem(authKey));
    } catch (error) {
      return null;
    }
  }

  function setAuth(payload) {
    localStorage.setItem(authKey, JSON.stringify(payload));
  }

  function clearAuth() {
    localStorage.removeItem(authKey);
  }

  function ensureAuth() {
    const auth = getAuth();
    if (!auth || !auth.token) {
      window.location.href = "/login.html";
      return null;
    }
    return auth;
  }

  async function api(path, options = {}) {
    const auth = getAuth();
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };

    if (auth?.token) {
      headers.Authorization = `Bearer ${auth.token}`;
    }

    let response;

    try {
      response = await fetch(apiUrl(path), {
        ...options,
        headers
      });
    } catch (error) {
      throw new Error("Nao foi possivel conectar ao backend. Abra pelo http://localhost:3000/login.html ou verifique se o npm start esta rodando.");
    }

    if (response.status === 401) {
      clearAuth();
      window.location.href = "/login.html";
      throw new Error("Sessao expirada.");
    }

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json") ? await response.json() : await response.text();

    if (!response.ok) {
      throw new Error(payload.message || "Nao foi possivel concluir a operacao.");
    }

    return payload;
  }

  function money(value) {
    return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function number(value) {
    return Number(value || 0).toLocaleString("pt-BR");
  }

  function date(value) {
    if (!value) return "-";
    return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString("pt-BR");
  }

  function month(value) {
    if (!value) return "-";
    const [year, mon] = String(value).split("-");
    return `${mon}/${year}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeStatus(value) {
    return String(value || "").replaceAll("_", " ");
  }

  function friendlyLabel(value) {
    const labels = {
      pessoa_fisica: "Pessoa fisica",
      pessoa_juridica: "Pessoa juridica",
      em_aberto: "Em aberto",
      pendente: "Pendente",
      emitida: "Emitida",
      paga: "Paga",
      cancelada: "Cancelada",
      pago: "Pago",
      atrasado: "Atrasado",
      ativo: "Ativo",
      inativo: "Inativo",
      administrador: "Administrador",
      financeiro: "Financeiro",
      contador: "Contador",
      funcionario: "Funcionario",
      servico: "Servico",
      produto: "Produto"
    };

    return labels[value] || normalizeStatus(value);
  }

  function statusBadge(value) {
    const safe = escapeHtml(value || "-");
    return `<span class="badge ${safe}">${escapeHtml(friendlyLabel(value))}</span>`;
  }

  function userRole() {
    return getAuth()?.user?.nivel || "";
  }

  function roleAllowed(roles) {
    return !roles || roles.includes(userRole());
  }

  function icon(name, size = 18) {
    return `<i data-lucide="${name}" style="width:${size}px;height:${size}px"></i>`;
  }

  function actionButton(action, id, label, iconName, tone = "secondary") {
    return `<button class="btn ${tone} action-btn" data-action="${action}" data-id="${id}" title="${escapeHtml(label)}">${icon(iconName, 15)} ${escapeHtml(label)}</button>`;
  }

  function refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function toast(message, type = "success") {
    let container = document.querySelector(".toast");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast";
      document.body.appendChild(container);
    }

    const item = document.createElement("div");
    item.className = `toast-message ${type}`;
    item.innerHTML = `${icon(type === "error" ? "alert-circle" : "check-circle")}<span>${escapeHtml(message)}</span>`;
    container.appendChild(item);
    refreshIcons();
    setTimeout(() => item.remove(), 4200);
  }

  function pageFromBody() {
    return document.body.dataset.page || "dashboard";
  }

  function currentPageMeta() {
    return pages[state.page] || pages.dashboard;
  }

  function navItems(user) {
    const base = [
      ["dashboard", "Dashboard", "layout-dashboard", "dashboard.html"],
      ["clientes", "Clientes", "building-2", "clientes.html"],
      ["servicos", "Servicos/Produtos", "package", "servicos.html"],
      ["notas", "Notas", "file-text", "notas.html"],
      ["impostos", "Impostos", "calculator", "impostos.html"],
      ["relatorios", "Relatorios", "bar-chart-3", "relatorios.html"]
    ];

    if (user.nivel === "administrador") {
      base.push(["usuarios", "Usuarios", "users", "usuarios.html"]);
    }

    if (["administrador", "contador"].includes(user.nivel)) {
      base.push(["configuracoes", "Configuracoes", "settings", "configuracoes.html"]);
    }

    return base;
  }

  function renderShell(user) {
    const meta = currentPageMeta();
    const initials = user.nome
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    document.body.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar" id="sidebar">
          <a class="brand-mark" href="dashboard.html" aria-label="FiscalFlow">
            <span class="brand-icon">${icon("receipt-text", 24)}</span>
            <span>FiscalFlow</span>
          </a>
          <nav class="nav-group">
            ${navItems(user)
              .map(([key, label, itemIcon, href]) => `
                <a class="nav-link ${key === state.page ? "active" : ""}" href="${href}">
                  ${icon(itemIcon)}
                  <span>${label}</span>
                </a>
              `)
              .join("")}
          </nav>
          <div class="sidebar-footer">
            <strong>MVP piloto</strong><br>
            Ambiente para demonstracao, organizacao e validacao. Emissao fiscal oficial entra em fase futura.
          </div>
        </aside>
        <main class="main">
          <header class="topbar">
            <div style="display:flex;align-items:center;gap:12px;">
              <button class="btn secondary icon-only menu-toggle" id="menuToggle" title="Abrir menu">${icon("menu")}</button>
              <div>
                <p class="page-kicker">${meta.kicker}</p>
                <h1 class="page-title">${meta.title}</h1>
              </div>
            </div>
            <div class="user-pill">
              <span class="avatar">${escapeHtml(initials)}</span>
              <div>
                <strong>${escapeHtml(user.nome)}</strong>
                <span>${escapeHtml(user.nivel)}</span>
              </div>
              <button class="btn ghost icon-only" id="logoutBtn" title="Sair">${icon("log-out")}</button>
            </div>
          </header>
          <section id="pageContent" class="page-content">
            <div class="loading">Carregando...</div>
          </section>
        </main>
      </div>
      <div class="modal-backdrop" id="modalRoot"></div>
      <div class="toast"></div>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
      clearAuth();
      window.location.href = "/login.html";
    });

    document.getElementById("menuToggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    refreshIcons();
  }

  function content() {
    return document.getElementById("pageContent");
  }

  function destroyCharts() {
    state.charts.forEach((chart) => chart.destroy());
    state.charts = [];
  }

  function chart(id, type, labels, datasets, options = {}) {
    const ctx = document.getElementById(id);
    if (!ctx || !window.Chart) return;

    const instance = new Chart(ctx, {
      type,
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" }
        },
        ...options
      }
    });

    state.charts.push(instance);
  }

  function modal(title, body, onSubmit) {
    const root = document.getElementById("modalRoot");
    root.className = "modal-backdrop open";
    root.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${escapeHtml(title)}</h2>
          <button class="btn ghost icon-only" id="modalClose" title="Fechar">${icon("x")}</button>
        </div>
        <div class="modal-body">${body}</div>
      </div>
    `;

    document.getElementById("modalClose").addEventListener("click", closeModal);
    root.addEventListener("click", (event) => {
      if (event.target === root) closeModal();
    }, { once: true });

    const form = root.querySelector("form");
    if (form && onSubmit) {
      form.addEventListener("submit", onSubmit);
    }

    refreshIcons();
  }

  function closeModal() {
    const root = document.getElementById("modalRoot");
    if (!root) return;
    root.className = "modal-backdrop";
    root.innerHTML = "";
  }

  function formData(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  function buildFields(fields, values = {}) {
    return fields.map((field) => {
      const value = values[field.name] ?? field.defaultValue ?? "";
      const required = field.required ? "required" : "";
      const full = field.full ? " full" : "";
      const label = `<label for="${field.name}">${field.label}</label>`;

      if (field.type === "select") {
        return `
          <div class="field${full}">
            ${label}
            <select id="${field.name}" name="${field.name}" ${required}>
              <option value="">Selecione</option>
              ${field.options.map((option) => {
                const optionValue = typeof option === "string" ? option : option.value;
                const optionLabel = typeof option === "string" ? option : option.label;
                return `<option value="${escapeHtml(optionValue)}" ${String(optionValue) === String(value) ? "selected" : ""}>${escapeHtml(optionLabel)}</option>`;
              }).join("")}
            </select>
          </div>
        `;
      }

      if (field.type === "textarea") {
        return `
          <div class="field${full}">
            ${label}
            <textarea id="${field.name}" name="${field.name}" ${required}>${escapeHtml(value)}</textarea>
          </div>
        `;
      }

      return `
        <div class="field${full}">
          ${label}
          <input id="${field.name}" name="${field.name}" type="${field.type || "text"}" value="${escapeHtml(value)}" ${required} ${field.step ? `step="${field.step}"` : ""}>
        </div>
      `;
    }).join("");
  }

  function table(columns, rows, actionsBuilder) {
    if (!rows.length) {
      return `
        <div class="empty-state">
          ${icon("search-x", 34)}
          <strong>Nenhum registro encontrado</strong>
          <span>Confira os filtros ou cadastre um novo item quando essa opcao estiver disponivel.</span>
        </div>
      `;
    }

    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              ${columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join("")}
              ${actionsBuilder ? "<th>Acoes</th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                ${columns.map((column) => `<td data-label="${escapeHtml(column.label)}">${column.render ? column.render(row) : escapeHtml(row[column.key])}</td>`).join("")}
                ${actionsBuilder ? `<td data-label="Acoes"><div class="actions">${actionsBuilder(row)}</div></td>` : ""}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  async function initLogin() {
    if (getAuth()?.token) {
      window.location.href = "/dashboard.html";
      return;
    }

    const form = document.getElementById("loginForm");
    document.querySelectorAll("[data-demo-email]").forEach((button) => {
      button.addEventListener("click", () => {
        form.email.value = button.dataset.demoEmail;
        form.senha.value = "123456";
        form.email.focus();
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = form.querySelector("button[type='submit']");
      button.disabled = true;
      button.innerHTML = `${icon("loader-circle")} Entrando...`;
      refreshIcons();

      try {
        const payload = await api("/api/login", {
          method: "POST",
          body: JSON.stringify(formData(form))
        });
        setAuth(payload);
        window.location.href = "/dashboard.html";
      } catch (error) {
        toast(error.message, "error");
      } finally {
        button.disabled = false;
        button.innerHTML = `${icon("log-in")} Entrar`;
        refreshIcons();
      }
    });

    refreshIcons();
  }

  async function initApp() {
    const auth = ensureAuth();
    if (!auth) return;

    state.page = pageFromBody();
    renderShell(auth.user);

    const routes = {
      dashboard: renderDashboard,
      clientes: () => renderCrud(clientesConfig()),
      servicos: () => renderCrud(servicosConfig()),
      notas: renderNotas,
      impostos: () => renderCrud(impostosConfig()),
      relatorios: renderRelatorios,
      usuarios: () => renderCrud(usuariosConfig()),
      configuracoes: renderConfiguracoes
    };

    const handler = routes[state.page] || renderDashboard;
    await handler();
    refreshIcons();
  }

  async function renderDashboard() {
    destroyCharts();
    content().innerHTML = `<div class="loading">Carregando painel...</div>`;

    try {
      const data = await api("/api/relatorios/dashboard");
      content().innerHTML = `
        <div class="metrics-grid">
          ${metric("Notas no mes", number(data.metricas.notasMes), "file-text")}
          ${metric("Faturamento", money(data.metricas.faturadoMes), "wallet", "accent")}
          ${metric("Impostos estimados", money(data.metricas.impostosEstimados), "calculator", "warning")}
          ${metric("Clientes", number(data.metricas.clientesCadastrados), "building-2", "success")}
          ${metric("Pendentes", number(data.metricas.notasPendentes), "clock", "warning")}
          ${metric("Pagas", number(data.metricas.notasPagas), "check-circle", "success")}
          ${metric("Proximos vencimentos", number(data.metricas.proximosVencimentos), "calendar-days")}
          ${metric("Status fiscal", "Estimado", "shield-alert", "accent")}
        </div>
        <div class="grid cols-2">
          ${chartPanel("Faturamento mensal", "Receita registrada nos ultimos meses", "chartFaturamento")}
          ${chartPanel("Notas por status", "Distribuicao dos lancamentos", "chartStatus")}
          ${chartPanel("Servicos mais vendidos", "Itens com maior recorrencia", "chartServicos")}
          ${chartPanel("Impostos por mes", "Estimativas cadastradas", "chartImpostos")}
        </div>
        <div class="panel" style="margin-top:16px;">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Proximos vencimentos</h2>
              <p class="panel-subtitle">Notas pendentes ou emitidas com data de vencimento.</p>
            </div>
          </div>
          ${table([
            { label: "Nota", key: "numero" },
            { label: "Cliente", key: "cliente_nome" },
            { label: "Valor", key: "valor", render: (row) => money(row.valor) },
            { label: "Vencimento", key: "vencimento", render: (row) => date(row.vencimento) },
            { label: "Status", key: "status", render: (row) => statusBadge(row.status) }
          ], data.proximosVencimentos)}
        </div>
      `;

      chart("chartFaturamento", "line", data.faturamentoMensal.map((item) => month(item.mes)), [{
        label: "Faturamento",
        data: data.faturamentoMensal.map((item) => Number(item.total)),
        borderColor: "#f97316",
        backgroundColor: "rgba(249, 115, 22, 0.13)",
        tension: 0.35,
        fill: true
      }]);

      chart("chartStatus", "doughnut", data.notasPorStatus.map((item) => normalizeStatus(item.status)), [{
        data: data.notasPorStatus.map((item) => Number(item.total)),
        backgroundColor: ["#f97316", "#16a34a", "#0f766e", "#dc2626"]
      }]);

      chart("chartServicos", "bar", data.servicosMaisVendidos.map((item) => item.nome), [{
        label: "Notas",
        data: data.servicosMaisVendidos.map((item) => Number(item.total)),
        backgroundColor: "#163b63"
      }]);

      chart("chartImpostos", "bar", data.impostosPorMes.map((item) => month(item.mes)), [{
        label: "Impostos",
        data: data.impostosPorMes.map((item) => Number(item.total)),
        backgroundColor: "#0f766e"
      }]);
    } catch (error) {
      content().innerHTML = errorPanel(error.message);
    }
  }

  function metric(label, value, itemIcon, tone = "") {
    return `
      <div class="metric-card ${tone}">
        <span class="metric-icon">${icon(itemIcon)}</span>
        <div>
          <div class="metric-label">${escapeHtml(label)}</div>
          <div class="metric-value">${escapeHtml(value)}</div>
        </div>
      </div>
    `;
  }

  function chartPanel(title, subtitle, canvasId) {
    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">${escapeHtml(title)}</h2>
            <p class="panel-subtitle">${escapeHtml(subtitle)}</p>
          </div>
        </div>
        <div class="chart-box"><canvas id="${canvasId}"></canvas></div>
      </div>
    `;
  }

  function errorPanel(message) {
    return `
      <div class="notice">
        ${icon("alert-triangle")}
        <div>
          <strong>Nao foi possivel carregar os dados</strong>
          <span>${escapeHtml(message)}</span>
        </div>
      </div>
    `;
  }

  function clientesConfig() {
    return {
      endpoint: "/api/clientes",
      title: "cliente",
      searchPlaceholder: "Buscar por nome, CPF/CNPJ ou e-mail",
      importRoles: ["administrador", "financeiro", "contador"],
      fields: [
        { name: "nome_razao_social", label: "Nome/Razao Social", required: true },
        { name: "cpf_cnpj", label: "CPF/CNPJ", required: true },
        { name: "email", label: "E-mail", type: "email" },
        { name: "telefone", label: "Telefone" },
        { name: "tipo", label: "Tipo", type: "select", required: true, options: [
          { value: "pessoa_fisica", label: "Pessoa fisica" },
          { value: "pessoa_juridica", label: "Pessoa juridica" }
        ] },
        { name: "endereco", label: "Endereco", full: true }
      ],
      columns: [
        { label: "Nome/Razao Social", key: "nome_razao_social" },
        { label: "CPF/CNPJ", key: "cpf_cnpj" },
        { label: "E-mail", key: "email" },
        { label: "Telefone", key: "telefone" },
        { label: "Tipo", key: "tipo", render: (row) => escapeHtml(friendlyLabel(row.tipo)) }
      ],
      createRoles: ["administrador", "financeiro", "contador", "funcionario"],
      editRoles: ["administrador", "financeiro", "contador"],
      deleteRoles: ["administrador", "financeiro"]
    };
  }

  function servicosConfig() {
    return {
      endpoint: "/api/servicos",
      title: "servico/produto",
      searchPlaceholder: "Buscar por nome, categoria ou descricao",
      fields: [
        { name: "nome", label: "Nome", required: true },
        { name: "categoria", label: "Categoria", required: true },
        { name: "valor_padrao", label: "Valor padrao", type: "number", step: "0.01", required: true },
        { name: "tipo", label: "Tipo", type: "select", required: true, options: [
          { value: "servico", label: "Servico" },
          { value: "produto", label: "Produto" }
        ] },
        { name: "descricao", label: "Descricao", type: "textarea", full: true }
      ],
      columns: [
        { label: "Nome", key: "nome" },
        { label: "Categoria", key: "categoria" },
        { label: "Tipo", key: "tipo", render: (row) => statusBadge(row.tipo) },
        { label: "Valor padrao", key: "valor_padrao", render: (row) => money(row.valor_padrao) }
      ],
      createRoles: ["administrador", "financeiro"],
      editRoles: ["administrador", "financeiro"],
      deleteRoles: ["administrador", "financeiro"]
    };
  }

  function impostosConfig() {
    return {
      endpoint: "/api/impostos",
      title: "imposto estimado",
      searchPlaceholder: "",
      intro: `
        <div class="notice" style="margin-bottom:16px;">
          ${icon("info")}
          <div>
            <strong>Valores apenas estimados</strong>
            <span>Os calculos devem ser conferidos por um contador antes de qualquer decisao fiscal.</span>
          </div>
        </div>
      `,
      fields: [
        { name: "competencia", label: "Competencia", type: "month", required: true },
        { name: "regime_tributario", label: "Regime tributario", type: "select", required: true, options: ["MEI", "Simples Nacional", "Lucro Presumido", "Lucro Real"] },
        { name: "valor_faturado_mes", label: "Valor faturado no mes", type: "number", step: "0.01", required: true },
        { name: "percentual_estimado", label: "Percentual estimado (%)", type: "number", step: "0.01", required: true },
        { name: "valor_estimado_imposto", label: "Valor estimado", type: "number", step: "0.01" },
        { name: "data_vencimento", label: "Data de vencimento", type: "date", required: true },
        { name: "status", label: "Status", type: "select", required: true, options: [
          { value: "em_aberto", label: "Em aberto" },
          { value: "pago", label: "Pago" },
          { value: "atrasado", label: "Atrasado" }
        ] },
        { name: "observacao", label: "Observacao", type: "textarea", full: true }
      ],
      columns: [
        { label: "Competencia", key: "competencia", render: (row) => month(row.competencia) },
        { label: "Regime", key: "regime_tributario" },
        { label: "Faturado", key: "valor_faturado_mes", render: (row) => money(row.valor_faturado_mes) },
        { label: "Imposto", key: "valor_estimado_imposto", render: (row) => money(row.valor_estimado_imposto) },
        { label: "Vencimento", key: "data_vencimento", render: (row) => date(row.data_vencimento) },
        { label: "Status", key: "status", render: (row) => statusBadge(row.status) }
      ],
      createRoles: ["administrador", "financeiro", "contador"],
      editRoles: ["administrador", "financeiro", "contador"],
      deleteRoles: ["administrador", "financeiro"]
    };
  }

  function usuariosConfig() {
    return {
      endpoint: "/api/usuarios",
      title: "usuario",
      searchPlaceholder: "Buscar por nome ou e-mail",
      fields: [
        { name: "nome", label: "Nome", required: true },
        { name: "email", label: "E-mail", type: "email", required: true },
        { name: "senha", label: "Senha", type: "password" },
        { name: "nivel", label: "Nivel de acesso", type: "select", required: true, options: ["administrador", "financeiro", "contador", "funcionario"] },
        { name: "status", label: "Status", type: "select", required: true, options: ["ativo", "inativo"] }
      ],
      columns: [
        { label: "Nome", key: "nome" },
        { label: "E-mail", key: "email" },
        { label: "Nivel", key: "nivel", render: (row) => statusBadge(row.nivel) },
        { label: "Status", key: "status", render: (row) => statusBadge(row.status) }
      ]
    };
  }

  async function renderCrud(config) {
    content().innerHTML = `<div class="loading">Carregando registros...</div>`;
    const rows = await api(config.endpoint).catch((error) => {
      content().innerHTML = errorPanel(error.message);
      return null;
    });
    if (!rows) return;

    state.data[config.endpoint] = rows;
    const search = config.searchPlaceholder ? `
      <div class="field" style="min-width:min(100%,340px);">
        <input id="crudSearch" type="search" placeholder="${escapeHtml(config.searchPlaceholder)}">
      </div>
    ` : "";

    const canCreate = roleAllowed(config.createRoles);
    const canEdit = roleAllowed(config.editRoles);
    const canDelete = roleAllowed(config.deleteRoles);
    const canImport = roleAllowed(config.importRoles);

    content().innerHTML = `
      ${config.intro || ""}
      <div class="toolbar">
        <div class="filters">${search}</div>
        <div class="filters">
          ${canImport ? `<button class="btn secondary" id="importRecords">${icon("upload")} Importar CSV</button>` : ""}
          ${canCreate ? `<button class="btn primary" id="newRecord">${icon("plus")} Novo ${escapeHtml(config.title)}</button>` : ""}
        </div>
      </div>
      <div id="crudTable"></div>
    `;

    function renderRows(list) {
      document.getElementById("crudTable").innerHTML = table(
        config.columns,
        list,
        canEdit || canDelete
          ? (row) => `
            ${canEdit ? actionButton("edit", row.id, "Editar", "pencil") : ""}
            ${canDelete ? actionButton("delete", row.id, "Excluir", "trash-2", "danger") : ""}
          `
          : null
      );
      refreshIcons();
    }

    renderRows(rows);

    const searchInput = document.getElementById("crudSearch");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const term = searchInput.value.toLowerCase();
        renderRows(rows.filter((row) => JSON.stringify(row).toLowerCase().includes(term)));
      });
    }

    document.getElementById("newRecord")?.addEventListener("click", () => openCrudModal(config));
    document.getElementById("importRecords")?.addEventListener("click", () => openImportClientesModal(config));
    document.getElementById("crudTable").addEventListener("click", async (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      const item = rows.find((row) => String(row.id) === button.dataset.id);

      if (button.dataset.action === "edit" && canEdit) {
        openCrudModal(config, item);
      }

      if (button.dataset.action === "delete" && canDelete) {
        if (!confirm("Deseja excluir este registro?")) return;
        try {
          await api(`${config.endpoint}/${button.dataset.id}`, { method: "DELETE" });
          toast("Registro excluido com sucesso.");
          await renderCrud(config);
        } catch (error) {
          toast(error.message, "error");
        }
      }
    });
  }

  function openImportClientesModal(config) {
    modal(
      "Importar clientes antigos",
      `
        <form id="importClientesForm">
          <div class="notice" style="margin-bottom:16px;">
            ${icon("info")}
            <div>
              <strong>Use um arquivo CSV exportado da planilha antiga</strong>
              <span>Colunas aceitas: nome_razao_social, cpf_cnpj, email, telefone, endereco e tipo. Tambem aceitamos nome, documento, cpf ou cnpj.</span>
            </div>
          </div>
          <div class="form-grid">
            <div class="field full">
              <label for="clientesCsv">Arquivo CSV</label>
              <input id="clientesCsv" name="clientesCsv" type="file" accept=".csv,text/csv" required>
            </div>
            <div class="field full">
              <label style="display:flex;align-items:center;gap:8px;font-weight:650;">
                <input name="atualizar_existentes" type="checkbox" value="true" style="width:18px;min-height:18px;">
                Atualizar clientes ja existentes pelo CPF/CNPJ
              </label>
            </div>
          </div>
          <div id="importPreview" class="empty-state" style="margin-top:12px;padding:18px;">
            ${icon("file-spreadsheet", 28)}
            <strong>Nenhum arquivo selecionado</strong>
            <span>Depois de escolher o CSV, clique em importar.</span>
          </div>
          <div class="form-actions">
            <a class="btn secondary" href="assets/modelos/clientes_importacao.csv" download>${icon("download")} Baixar modelo</a>
            <button type="button" class="btn secondary" id="cancelModal">${icon("x")} Cancelar</button>
            <button type="submit" class="btn primary">${icon("upload")} Importar</button>
          </div>
        </form>
      `,
      async (event) => {
        event.preventDefault();
        const fileInput = document.getElementById("clientesCsv");
        const file = fileInput.files[0];

        if (!file) {
          toast("Selecione um arquivo CSV.", "error");
          return;
        }

        try {
          const csv = await file.text();
          const payload = {
            csv,
            atualizar_existentes: Boolean(event.target.atualizar_existentes.checked)
          };
          const result = await api("/api/clientes/importar", {
            method: "POST",
            body: JSON.stringify(payload)
          });

          document.getElementById("importPreview").innerHTML = `
            ${icon("check-circle", 30)}
            <strong>Importacao concluida</strong>
            <span>Total: ${number(result.summary.total)} | Criados: ${number(result.summary.criados)} | Atualizados: ${number(result.summary.atualizados)} | Ignorados: ${number(result.summary.ignorados)}</span>
          `;

          if (result.summary.erros.length) {
            document.getElementById("importPreview").innerHTML += `
              <div style="width:100%;max-height:150px;overflow:auto;text-align:left;margin-top:8px;">
                ${result.summary.erros.slice(0, 8).map((erro) => `<div>${escapeHtml(erro)}</div>`).join("")}
              </div>
            `;
          }

          toast("Clientes importados.");
          await renderCrud(config);
          setTimeout(closeModal, 1200);
        } catch (error) {
          toast(error.message, "error");
        }
      }
    );

    document.getElementById("cancelModal").addEventListener("click", closeModal);
    document.getElementById("clientesCsv").addEventListener("change", (event) => {
      const file = event.target.files[0];
      document.getElementById("importPreview").innerHTML = file
        ? `${icon("file-check", 28)}<strong>${escapeHtml(file.name)}</strong><span>Arquivo pronto para importar.</span>`
        : `${icon("file-spreadsheet", 28)}<strong>Nenhum arquivo selecionado</strong><span>Depois de escolher o CSV, clique em importar.</span>`;
      refreshIcons();
    });
  }

  function openCrudModal(config, item = null) {
    const fields = config.fields.map((field) => {
      if (config.endpoint === "/api/usuarios" && field.name === "senha" && !item) {
        return { ...field, required: true };
      }

      return field;
    });

    modal(
      item ? `Editar ${config.title}` : `Novo ${config.title}`,
      `
        <form>
          <div class="form-grid">${buildFields(fields, item || {})}</div>
          <div class="form-actions">
            <button type="button" class="btn secondary" id="cancelModal">${icon("x")} Cancelar</button>
            <button type="submit" class="btn primary">${icon("save")} Salvar</button>
          </div>
        </form>
      `,
      async (event) => {
        event.preventDefault();
        const payload = formData(event.target);

        try {
          await api(item ? `${config.endpoint}/${item.id}` : config.endpoint, {
            method: item ? "PUT" : "POST",
            body: JSON.stringify(payload)
          });
          closeModal();
          toast("Registro salvo com sucesso.");
          await renderCrud(config);
        } catch (error) {
          toast(error.message, "error");
        }
      }
    );

    document.getElementById("cancelModal").addEventListener("click", closeModal);
  }

  async function renderNotas() {
    content().innerHTML = `<div class="loading">Carregando notas...</div>`;

    try {
      const [notas, clientes, servicos] = await Promise.all([
        api("/api/notas"),
        api("/api/clientes"),
        api("/api/servicos")
      ]);

      state.data.notas = notas;
      state.data.clientes = clientes;
      state.data.servicos = servicos;

      content().innerHTML = `
        <div class="toolbar">
          <div class="filters">
            <div class="field"><input id="notaSearch" type="search" placeholder="Pesquisar nota, cliente ou descricao"></div>
            <div class="field"><select id="notaCliente"><option value="">Todos os clientes</option>${clientes.map((cliente) => `<option value="${cliente.id}">${escapeHtml(cliente.nome_razao_social)}</option>`).join("")}</select></div>
            <div class="field"><input id="notaMes" type="month"></div>
            <div class="field"><select id="notaStatus"><option value="">Todos os status</option><option value="pendente">Pendente</option><option value="emitida">Emitida</option><option value="paga">Paga</option><option value="cancelada">Cancelada</option></select></div>
          </div>
          ${roleAllowed(["administrador", "financeiro", "funcionario"]) ? `<button class="btn primary" id="newNota">${icon("plus")} Nova nota</button>` : ""}
        </div>
        <div id="notasTable"></div>
      `;

      renderNotasTable(notas);
      ["notaSearch", "notaCliente", "notaMes", "notaStatus"].forEach((id) => {
        document.getElementById(id).addEventListener("input", filterNotas);
      });
      document.getElementById("newNota")?.addEventListener("click", () => openNotaModal());
    } catch (error) {
      content().innerHTML = errorPanel(error.message);
    }
  }

  function filterNotas() {
    const search = document.getElementById("notaSearch").value.toLowerCase();
    const clienteId = document.getElementById("notaCliente").value;
    const mes = document.getElementById("notaMes").value;
    const status = document.getElementById("notaStatus").value;

    const filtered = state.data.notas.filter((nota) => {
      const matchesSearch = !search || JSON.stringify(nota).toLowerCase().includes(search);
      const matchesCliente = !clienteId || String(nota.cliente_id) === clienteId;
      const matchesMes = !mes || String(nota.data_emissao).slice(0, 7) === mes;
      const matchesStatus = !status || nota.status === status;
      return matchesSearch && matchesCliente && matchesMes && matchesStatus;
    });

    renderNotasTable(filtered);
  }

  function renderNotasTable(rows) {
    const canEditNota = roleAllowed(["administrador", "financeiro", "funcionario"]);
    const canDeleteNota = roleAllowed(["administrador", "financeiro"]);

    document.getElementById("notasTable").innerHTML = table([
      { label: "Numero", key: "numero" },
      { label: "Cliente", key: "cliente_nome" },
      { label: "Servico/Produto", key: "servico_nome", render: (row) => escapeHtml(row.servico_nome || "-") },
      { label: "Valor", key: "valor", render: (row) => money(row.valor) },
      { label: "Data", key: "data_emissao", render: (row) => date(row.data_emissao) },
      { label: "Vencimento", key: "vencimento", render: (row) => date(row.vencimento) },
      { label: "Status", key: "status", render: (row) => statusBadge(row.status) }
    ], rows, (row) => `
      ${canEditNota ? actionButton("edit", row.id, "Editar", "pencil") : ""}
      ${canEditNota ? actionButton("paga", row.id, "Marcar paga", "check", "success") : ""}
      ${canEditNota ? actionButton("cancelada", row.id, "Cancelar", "ban") : ""}
      ${actionButton("pdf", row.id, "PDF", "download")}
      ${canDeleteNota ? actionButton("delete", row.id, "Excluir", "trash-2", "danger") : ""}
    `);

    document.getElementById("notasTable").onclick = async (event) => {
      // A tabela usa delegacao de eventos: qualquer clique nos botoes de acao passa por aqui.
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      const nota = state.data.notas.find((item) => String(item.id) === button.dataset.id);

      if (button.dataset.action === "edit" && canEditNota) {
        openNotaModal(nota);
      }

      if (["paga", "cancelada"].includes(button.dataset.action) && canEditNota) {
        await updateNotaStatus(button.dataset.id, button.dataset.action);
      }

      if (button.dataset.action === "pdf") {
        // Ao clicar em PDF, o frontend pede o arquivo ao backend e inicia o download no navegador.
        await downloadNotaPdf(button.dataset.id, nota?.numero || "nota");
      }

      if (button.dataset.action === "delete" && canDeleteNota) {
        if (!confirm("Deseja excluir esta nota?")) return;
        try {
          await api(`/api/notas/${button.dataset.id}`, { method: "DELETE" });
          toast("Nota excluida com sucesso.");
          await renderNotas();
        } catch (error) {
          toast(error.message, "error");
        }
      }
    };

    refreshIcons();
  }

  function notaFields(item = {}) {
    return [
      { name: "cliente_id", label: "Cliente", type: "select", required: true, options: state.data.clientes.map((cliente) => ({ value: cliente.id, label: cliente.nome_razao_social })) },
      { name: "servico_id", label: "Servico/Produto", type: "select", options: state.data.servicos.map((servico) => ({ value: servico.id, label: `${servico.nome} - ${money(servico.valor_padrao)}` })) },
      { name: "valor", label: "Valor", type: "number", step: "0.01", required: true },
      { name: "data_emissao", label: "Data", type: "date", required: true },
      { name: "vencimento", label: "Vencimento", type: "date" },
      { name: "status", label: "Status", type: "select", required: true, options: ["pendente", "emitida", "paga", "cancelada"] },
      { name: "forma_pagamento", label: "Forma de pagamento", type: "select", options: ["PIX", "Boleto", "Cartao", "Transferencia", "Dinheiro"] },
      { name: "descricao", label: "Descricao", type: "textarea", full: true, required: true },
      { name: "observacoes", label: "Observacoes", type: "textarea", full: true }
    ].map((field) => ({ ...field, defaultValue: item[field.name] ? String(item[field.name]).slice(0, field.type === "date" ? 10 : undefined) : field.defaultValue }));
  }

  function openNotaModal(item = null) {
    modal(
      item ? "Editar nota" : "Nova nota",
      `
        <form>
          <div class="form-grid">${buildFields(notaFields(item || {}), item || {})}</div>
          <div class="form-actions">
            <button type="button" class="btn secondary" id="cancelModal">${icon("x")} Cancelar</button>
            <button type="submit" class="btn primary">${icon("save")} Salvar</button>
          </div>
        </form>
      `,
      async (event) => {
        event.preventDefault();
        try {
          await api(item ? `/api/notas/${item.id}` : "/api/notas", {
            method: item ? "PUT" : "POST",
            body: JSON.stringify(formData(event.target))
          });
          closeModal();
          toast("Nota salva com sucesso.");
          await renderNotas();
        } catch (error) {
          toast(error.message, "error");
        }
      }
    );

    document.getElementById("cancelModal").addEventListener("click", closeModal);
    const servicoSelect = document.querySelector("[name='servico_id']");
    const valorInput = document.querySelector("[name='valor']");
    servicoSelect.addEventListener("change", () => {
      const servico = state.data.servicos.find((itemServico) => String(itemServico.id) === servicoSelect.value);
      if (servico && !valorInput.value) {
        valorInput.value = servico.valor_padrao;
      }
    });
  }

  async function updateNotaStatus(id, status) {
    try {
      await api(`/api/notas/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      toast("Status atualizado.");
      await renderNotas();
    } catch (error) {
      toast(error.message, "error");
    }
  }

  async function downloadNotaPdf(id, numero) {
    const auth = getAuth();

    try {
      // Esta rota devolve o PDF binario da nota; por isso usamos fetch direto e lemos como blob.
      const response = await fetch(apiUrl(`/api/notas/${id}/pdf`), {
        headers: {
          Authorization: `Bearer ${auth.token}`
        }
      });

      if (!response.ok) {
        throw new Error("Nao foi possivel gerar o PDF da nota.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      // O atributo download faz o navegador salvar o arquivo em vez de navegar para ele.
      link.download = `nota-${numero}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast(error.message, "error");
    }
  }

  async function renderConfiguracoes() {
    content().innerHTML = `<div class="loading">Carregando configuracoes...</div>`;

    try {
      const config = await api("/api/configuracoes");
      const fields = [
        { name: "nome_empresa", label: "Nome da empresa", required: true },
        { name: "cnpj", label: "CNPJ", required: true },
        { name: "logo_url", label: "Logo (URL)" },
        { name: "regime_tributario", label: "Regime tributario", type: "select", required: true, options: ["MEI", "Simples Nacional", "Lucro Presumido", "Lucro Real"] },
        { name: "email_contato", label: "E-mail de contato", type: "email", required: true },
        { name: "percentual_padrao_imposto", label: "Percentual padrao de imposto", type: "number", step: "0.01" },
        { name: "contador_nome", label: "Nome do contador" },
        { name: "contador_email", label: "E-mail do contador", type: "email" },
        { name: "contador_telefone", label: "Telefone do contador" }
      ];

      content().innerHTML = `
        <div class="panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Dados da empresa</h2>
              <p class="panel-subtitle">Configuracoes usadas em relatorios, simulacoes e futuras integracoes fiscais.</p>
            </div>
          </div>
          <form id="configForm">
            <div class="form-grid">${buildFields(fields, config || {})}</div>
            <div class="form-actions">
              <button class="btn primary" type="submit">${icon("save")} Salvar configuracoes</button>
            </div>
          </form>
        </div>
      `;

      document.getElementById("configForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        try {
          await api("/api/configuracoes", {
            method: "PUT",
            body: JSON.stringify(formData(event.target))
          });
          toast("Configuracoes salvas com sucesso.");
        } catch (error) {
          toast(error.message, "error");
        }
      });
    } catch (error) {
      content().innerHTML = errorPanel(error.message);
    }
  }

  async function renderRelatorios() {
    destroyCharts();
    content().innerHTML = `
      <div class="toolbar">
        <div class="filters">
          <div class="field"><input type="date" id="relInicio"></div>
          <div class="field"><input type="date" id="relFim"></div>
          <button class="btn secondary" id="filtrarRelatorio">${icon("filter")} Filtrar</button>
        </div>
        <div class="filters">
          <button class="btn secondary" id="csvRelatorio">${icon("file-spreadsheet")} Excel/CSV</button>
          <button class="btn primary" id="pdfRelatorio">${icon("file-down")} PDF</button>
        </div>
      </div>
      <div id="relatorioContent"><div class="loading">Carregando relatorios...</div></div>
    `;

    document.getElementById("filtrarRelatorio").addEventListener("click", loadRelatorios);
    document.getElementById("csvRelatorio").addEventListener("click", exportRelatorioCsv);
    document.getElementById("pdfRelatorio").addEventListener("click", exportRelatorioPdf);
    await loadRelatorios();
  }

  async function loadRelatorios() {
    const inicio = document.getElementById("relInicio")?.value || "";
    const fim = document.getElementById("relFim")?.value || "";
    const params = new URLSearchParams();
    if (inicio) params.set("inicio", inicio);
    if (fim) params.set("fim", fim);

    try {
      const data = await api(`/api/relatorios?${params.toString()}`);
      state.data.relatorios = data;
      renderRelatorioData(data);
    } catch (error) {
      document.getElementById("relatorioContent").innerHTML = errorPanel(error.message);
    }
  }

  function renderRelatorioData(data) {
    destroyCharts();
    const totalFaturado = data.faturamentoPorPeriodo.reduce((sum, item) => sum + Number(item.total || 0), 0);
    const totalImpostos = data.impostosEstimados.reduce((sum, item) => sum + Number(item.valor_estimado_imposto || 0), 0);
    const pendencias = data.notasAtrasadasOuPendentes.length;

    document.getElementById("relatorioContent").innerHTML = `
      <div class="report-summary">
        ${metric("Faturamento filtrado", money(totalFaturado), "wallet", "accent")}
        ${metric("Impostos estimados", money(totalImpostos), "calculator", "warning")}
        ${metric("Notas pendentes/atrasadas", number(pendencias), "clock")}
      </div>
      <div class="grid cols-2">
        ${chartPanel("Faturamento por periodo", "Totais agrupados por mes", "relChartFaturamento")}
        ${chartPanel("Notas por status", "Distribuicao no periodo", "relChartStatus")}
      </div>
      <div class="grid cols-2" style="margin-top:16px;">
        <div class="panel">
          <div class="panel-header"><div><h2 class="panel-title">Notas por cliente</h2><p class="panel-subtitle">Clientes com maior volume de notas.</p></div></div>
          ${table([
            { label: "Cliente", key: "cliente" },
            { label: "Notas", key: "total_notas" },
            { label: "Total", key: "total_faturado", render: (row) => money(row.total_faturado) }
          ], data.notasPorCliente)}
        </div>
        <div class="panel">
          <div class="panel-header"><div><h2 class="panel-title">Servicos mais vendidos</h2><p class="panel-subtitle">Ranking por quantidade.</p></div></div>
          ${table([
            { label: "Servico/Produto", key: "nome" },
            { label: "Quantidade", key: "quantidade" },
            { label: "Total", key: "total", render: (row) => money(row.total) }
          ], data.servicosMaisVendidos)}
        </div>
      </div>
      <div class="panel" style="margin-top:16px;">
        <div class="panel-header"><div><h2 class="panel-title">Impostos estimados</h2><p class="panel-subtitle">Valores de apoio para conferencia contabil.</p></div></div>
        ${table([
          { label: "Competencia", key: "competencia", render: (row) => month(row.competencia) },
          { label: "Regime", key: "regime_tributario" },
          { label: "Faturado", key: "valor_faturado_mes", render: (row) => money(row.valor_faturado_mes) },
          { label: "Estimado", key: "valor_estimado_imposto", render: (row) => money(row.valor_estimado_imposto) },
          { label: "Status", key: "status", render: (row) => statusBadge(row.status) }
        ], data.impostosEstimados)}
      </div>
      <div class="panel" style="margin-top:16px;">
        <div class="panel-header"><div><h2 class="panel-title">Notas atrasadas ou pendentes</h2><p class="panel-subtitle">Lancamentos que precisam de acompanhamento.</p></div></div>
        ${table([
          { label: "Nota", key: "numero" },
          { label: "Cliente", key: "cliente" },
          { label: "Valor", key: "valor", render: (row) => money(row.valor) },
          { label: "Vencimento", key: "vencimento", render: (row) => date(row.vencimento) },
          { label: "Status", key: "status", render: (row) => statusBadge(row.status) }
        ], data.notasAtrasadasOuPendentes)}
      </div>
    `;

    chart("relChartFaturamento", "bar", data.faturamentoPorPeriodo.map((item) => month(item.periodo)), [{
      label: "Faturamento",
      data: data.faturamentoPorPeriodo.map((item) => Number(item.total)),
      backgroundColor: "#f97316"
    }]);

    chart("relChartStatus", "doughnut", data.notasPorStatus.map((item) => normalizeStatus(item.status)), [{
      data: data.notasPorStatus.map((item) => Number(item.total)),
      backgroundColor: ["#f97316", "#16a34a", "#0f766e", "#dc2626"]
    }]);

    refreshIcons();
  }

  function exportRelatorioCsv() {
    const data = state.data.relatorios;
    if (!data) return toast("Carregue um relatorio antes de exportar.", "error");

    const rows = [["Tipo", "Descricao", "Quantidade/Status", "Valor"]];
    data.faturamentoPorPeriodo.forEach((item) => rows.push(["Faturamento", item.periodo, "", item.total]));
    data.notasPorCliente.forEach((item) => rows.push(["Cliente", item.cliente, item.total_notas, item.total_faturado]));
    data.impostosEstimados.forEach((item) => rows.push(["Imposto", item.competencia, item.status, item.valor_estimado_imposto]));

    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "relatorio-fiscalflow.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportRelatorioPdf() {
    const data = state.data.relatorios;
    if (!data) return toast("Carregue um relatorio antes de exportar.", "error");
    if (!window.jspdf) return toast("Biblioteca de PDF indisponivel.", "error");

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const totalFaturado = data.faturamentoPorPeriodo.reduce((sum, item) => sum + Number(item.total || 0), 0);
    const totalImpostos = data.impostosEstimados.reduce((sum, item) => sum + Number(item.valor_estimado_imposto || 0), 0);

    doc.setFontSize(18);
    doc.text("FiscalFlow - Relatorio Gerencial", 14, 18);
    doc.setFontSize(10);
    doc.text("Documento gerado para demonstracao do MVP. Impostos sao estimativas.", 14, 26);
    doc.setFontSize(12);
    doc.text(`Faturamento: ${money(totalFaturado)}`, 14, 42);
    doc.text(`Impostos estimados: ${money(totalImpostos)}`, 14, 50);
    doc.text(`Notas pendentes/atrasadas: ${data.notasAtrasadasOuPendentes.length}`, 14, 58);
    doc.text("Principais clientes:", 14, 76);

    let y = 86;
    data.notasPorCliente.slice(0, 8).forEach((item) => {
      doc.text(`${item.cliente} - ${item.total_notas} notas - ${money(item.total_faturado)}`, 14, y);
      y += 8;
    });

    doc.save("relatorio-fiscalflow.pdf");
  }

  function boot() {
    if (document.body.dataset.page === "login") {
      initLogin();
    } else {
      initApp();
    }
  }

  return {
    boot
  };
})();

document.addEventListener("DOMContentLoaded", FiscalFlow.boot);
