const express = require("express");
const controller = require("../controllers/configuracoesController");

const router = express.Router();

router.get("/", controller.getConfiguracoes);
router.put("/", controller.updateConfiguracoes);

module.exports = router;
