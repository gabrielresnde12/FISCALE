const express = require("express");
const controller = require("../controllers/clientesController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.listClientes);
router.get("/:id", controller.getCliente);
router.post("/importar", authorize("administrador", "financeiro", "contador"), controller.importClientes);
router.post("/", authorize("administrador", "financeiro", "contador", "funcionario"), controller.createCliente);
router.put("/:id", authorize("administrador", "financeiro", "contador"), controller.updateCliente);
router.delete("/:id", authorize("administrador", "financeiro"), controller.deleteCliente);

module.exports = router;
