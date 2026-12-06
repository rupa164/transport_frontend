const { after, test } = require("node:test");
const assert = require("node:assert/strict");

const originalSecret = process.env.ADMIN_SESSION_SECRET;
process.env.ADMIN_SESSION_SECRET = "test-only-session-secret-with-more-than-32-characters";

const {
  createAdminSessionCookie,
  createAdminSessionToken,
  isValidAdminSession,
} = require("./admin-session.cjs");

after(() => {
  if (originalSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
  else process.env.ADMIN_SESSION_SECRET = originalSecret;
});

test("accepts a valid signed, unexpired admin session", () => {
  const token = createAdminSessionToken();
  assert.equal(isValidAdminSession(token), true);
});

test("rejects tampered and expired admin sessions", () => {
  const token = createAdminSessionToken();
  const [expiry, signature] = token.split(".");
  const tampered = `${Number(expiry) + 1}.${signature}`;

  assert.equal(isValidAdminSession(tampered), false);
  assert.equal(isValidAdminSession(createAdminSessionToken(1)), false);
});

test("marks the admin session cookie HttpOnly and SameSite strict", () => {
  const cookie = createAdminSessionCookie(createAdminSessionToken(), false);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
});
