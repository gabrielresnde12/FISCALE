const crypto = require("crypto");

const algorithm = "pbkdf2_sha256";
const iterations = 120000;
const keyLength = 32;
const digest = "sha256";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(String(password), salt, iterations, keyLength, digest).toString("hex");
  return `${algorithm}$${iterations}$${salt}$${hash}`;
}

function verifyPassword(password, storedPassword) {
  if (!storedPassword) {
    return false;
  }

  const parts = String(storedPassword).split("$");

  if (parts.length !== 4 || parts[0] !== algorithm) {
    // Compatibility path for old demo records. Login upgrades them to a hash.
    return String(password) === String(storedPassword);
  }

  const [, storedIterations, salt, storedHash] = parts;
  const hash = crypto
    .pbkdf2Sync(String(password), salt, Number(storedIterations), keyLength, digest)
    .toString("hex");

  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(storedHash, "hex"));
}

function needsPasswordUpgrade(storedPassword) {
  return !String(storedPassword || "").startsWith(`${algorithm}$`);
}

module.exports = {
  hashPassword,
  verifyPassword,
  needsPasswordUpgrade
};
