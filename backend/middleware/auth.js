const { verifyToken } = require("../auth/tokens");

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Sessao invalida ou expirada." });
  }

  const token = header.replace("Bearer ", "").trim();
  const user = verifyToken(token);

  if (!user || !user.id || !user.nivel) {
    return res.status(401).json({ message: "Token de acesso invalido ou expirado." });
  }

  req.user = user;
  next();
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.nivel)) {
      return res.status(403).json({ message: "Voce nao tem permissao para esta acao." });
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize
};
