const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const { hashPassword } = require("./auth/passwords");

dotenv.config();

async function initDatabase() {
  const sqlPath = path.join(__dirname, "database.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true
  });

  try {
    await connection.query(sql);
    await connection.query(
      `UPDATE fiscalflow.usuarios
       SET senha = ?
       WHERE senha = '123456'`,
      [hashPassword("123456")]
    );
    console.log("Banco fiscalflow criado e populado com sucesso.");
  } finally {
    await connection.end();
  }
}

initDatabase().catch((error) => {
  console.error("Nao foi possivel inicializar o banco:", error.message);
  process.exit(1);
});
