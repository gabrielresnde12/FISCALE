const express = require("express");
const controller = require("../controllers/impostosController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.listImpostos);
router.get("/:id", controller.getImposto);
router.post("/", authorize("administrador", "financeiro", "contador"), controller.createImposto);
router.put("/:id", authorize("administrador", "financeiro", "contador"), controller.updateImposto);
router.delete("/:id", authorize("administrador", "financeiro"), controller.deleteImposto);

module.exports = router;
