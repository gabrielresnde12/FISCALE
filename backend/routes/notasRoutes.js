const express = require("express");
const controller = require("../controllers/notasController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.listNotas);
// Gera um PDF sob demanda para a nota selecionada e devolve o arquivo na resposta HTTP.
router.get("/:id/pdf", controller.generateNotaPdf);
router.patch("/:id/status", authorize("administrador", "financeiro", "funcionario"), controller.updateNotaStatus);
router.get("/:id", controller.getNota);
router.post("/", authorize("administrador", "financeiro", "funcionario"), controller.createNota);
router.put("/:id", authorize("administrador", "financeiro", "funcionario"), controller.updateNota);
router.delete("/:id", authorize("administrador", "financeiro"), controller.deleteNota);

module.exports = router;
