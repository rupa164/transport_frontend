const { createHmac, randomBytes, timingSafeEqual } = require("node:crypto");

const adminSessionCookieName = "trucklink_admin_session";
const sessionDurationSeconds = 8 * 60 * 60;
const developmentSecretKey = "__trucklinkAdminSessionSecret";

function getSecret() {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  if (process.env.NODE_ENV === "production") return null;

  if (!globalThis[developmentSecretKey]) {
    globalThis[developmentSecretKey] = randomBytes(32).toString("base64url");
  }
  return globalThis[developmentSecretKey];
}

function isSessionConfigured() {
  const secret = getSecret();
  return Boolean(secret && Buffer.byteLength(secret) >= 32);
}

function createAdminSessionToken(expiresAt = Math.floor(Date.now() / 1000) + sessionDurationSeconds) {
  const secret = getSecret();
  if (!isSessionConfigured()) throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters in production.");

  const expiry = String(expiresAt);
  const signature = createHmac("sha256", secret).update(expiry).digest("base64url");
  return `${expiry}.${signature}`;
}

function isValidAdminSession(token) {
  if (typeof token !== "string") return false;
  const [expiry, signature, extra] = token.split(".");
  if (extra !== undefined || !/^\d+$/.test(expiry || "") || !signature) return false;

  const expiresAt = Number(expiry);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return false;

  const secret = getSecret();
  if (!isSessionConfigured()) return false;

  const expected = createHmac("sha256", secret).update(expiry).digest();
  let actual;
  try {
    actual = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function createAdminSessionCookie(token, secure = process.env.NODE_ENV === "production") {
  const flags = [
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${sessionDurationSeconds}`,
  ];
  if (secure) flags.push("Secure");
  return `${adminSessionCookieName}=${token}; ${flags.join("; ")}`;
}

function clearAdminSessionCookie(secure = process.env.NODE_ENV === "production") {
  const flags = [
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  ];
  if (secure) flags.push("Secure");
  return `${adminSessionCookieName}=; ${flags.join("; ")}`;
}

module.exports = {
  adminSessionCookieName,
  clearAdminSessionCookie,
  createAdminSessionCookie,
  createAdminSessionToken,
  isSessionConfigured,
  isValidAdminSession,
};
