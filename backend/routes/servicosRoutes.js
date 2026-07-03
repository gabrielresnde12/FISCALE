const express = require("express");
const controller = require("../controllers/servicosController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.listServicos);
router.get("/:id", controller.getServico);
router.post("/", authorize("administrador", "financeiro"), controller.createServico);
router.put("/:id", authorize("administrador", "financeiro"), controller.updateServico);
router.delete("/:id", authorize("administrador", "financeiro"), controller.deleteServico);

module.exports = router;
