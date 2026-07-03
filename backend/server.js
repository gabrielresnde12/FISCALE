const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const { pool } = require("./db");
const { authenticate, authorize } = require("./middleware/auth");
const { securityHeaders, loginRateLimit } = require("./middleware/security");

const loginRoutes = require("./routes/loginRoutes");
const clientesRoutes = require("./routes/clientesRoutes");
const servicosRoutes = require("./routes/servicosRoutes");
const notasRoutes = require("./routes/notasRoutes");
const impostosRoutes = require("./routes/impostosRoutes");
const relatoriosRoutes = require("./routes/relatoriosRoutes");
const usuariosRoutes = require("./routes/usuariosRoutes");
const configuracoesRoutes = require("./routes/configuracoesRoutes");

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const frontendPath = path.join(__dirname, "..", "frontend");
const corsOrigins = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(securityHeaders);
app.use(cors({
  origin(origin, callback) {
    if (!origin || corsOrigins.includes("*") || corsOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origem nao permitida pelo CORS."));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(frontendPath));

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(500).json({ status: "error", database: "disconnected", details: error.message });
  }
});

app.use("/api/login", loginRateLimit(), loginRoutes);
app.use("/api/clientes", authenticate, clientesRoutes);
app.use("/api/servicos", authenticate, servicosRoutes);
app.use("/api/notas", authenticate, notasRoutes);
app.use("/api/impostos", authenticate, impostosRoutes);
app.use("/api/relatorios", authenticate, relatoriosRoutes);
app.use("/api/usuarios", authenticate, authorize("administrador"), usuariosRoutes);
app.use("/api/configuracoes", authenticate, authorize("administrador", "contador"), configuracoesRoutes);

app.get("/", (req, res) => {
  res.redirect("/login.html");
});

app.get("*", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`FiscalFlow em execucao na porta ${PORT}`);
});
