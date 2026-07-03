const express = require("express");
const controller = require("../controllers/relatoriosController");

const router = express.Router();

router.get("/dashboard", controller.getDashboard);
router.get("/", controller.getRelatorios);

module.exports = router;
