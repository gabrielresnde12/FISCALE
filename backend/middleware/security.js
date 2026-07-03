function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
}

function loginRateLimit({ windowMs = 15 * 60 * 1000, max = 20 } = {}) {
  const attempts = new Map();

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress || "unknown";
    const now = Date.now();
    const record = attempts.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    attempts.set(key, record);

    if (record.count > max) {
      return res.status(429).json({ message: "Muitas tentativas de login. Aguarde alguns minutos e tente novamente." });
    }

    next();
  };
}

module.exports = {
  securityHeaders,
  loginRateLimit
};
