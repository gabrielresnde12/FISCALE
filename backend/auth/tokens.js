const crypto = require("crypto");

function base64UrlEncode(value) {
  return Buffer.from(JSON.stringify(value))
    .toString("base64url");
}

function base64UrlDecode(value) {
  return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
}

function getJwtSecret() {
  return process.env.JWT_SECRET || "fiscalflow-dev-secret-change-in-production";
}

function getTokenTtlSeconds() {
  return Number(process.env.JWT_EXPIRES_IN_SECONDS || 60 * 60 * 8);
}

function sign(input) {
  return crypto.createHmac("sha256", getJwtSecret()).update(input).digest("base64url");
}

function createToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    sub: user.id,
    id: user.id,
    nome: user.nome,
    email: user.email,
    nivel: user.nivel,
    iat: now,
    exp: now + getTokenTtlSeconds()
  };

  const encodedHeader = base64UrlEncode(header);
  const encodedPayload = base64UrlEncode(payload);
  const signature = sign(`${encodedHeader}.${encodedPayload}`);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

function verifyToken(token) {
  const parts = String(token || "").split(".");

  if (parts.length !== 3) {
    return null;
  }

  const [encodedHeader, encodedPayload, signature] = parts;
  const expectedSignature = sign(`${encodedHeader}.${encodedPayload}`);

  if (
    signature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  ) {
    return null;
  }

  const payload = base64UrlDecode(encodedPayload);
  const now = Math.floor(Date.now() / 1000);

  if (!payload.exp || payload.exp < now) {
    return null;
  }

  return payload;
}

module.exports = {
  createToken,
  verifyToken
};
