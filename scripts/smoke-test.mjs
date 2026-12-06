import assert from "node:assert/strict";
const base = (process.env.LADY_API_URL || "https://br-steep-bar-beipn5bj-ladyapi.compute.c-9.us-east-2.aws.neon.tech").replace(/\/$/, "");
async function request(path, init) {
  return fetch(base + path, { signal: AbortSignal.timeout(20000), ...init });
}
const health = await request("/");
assert.equal(health.status, 200, "API health endpoint must return HTTP 200");
assert.equal((await health.json()).ok, true, "API health response must contain ok=true");
const settings = await request("/settings");
assert.equal(settings.status, 200, "Store settings endpoint must return HTTP 200");
assert.ok((await settings.json()).settings, "Settings response must contain settings");
const products = await request("/products");
assert.equal(products.status, 200, "Products endpoint must return HTTP 200");
assert.ok(Array.isArray((await products.json()).products), "Products response must contain a products array");
const preflight = await request("/orders", {
  method: "OPTIONS",
  headers: { Origin: "https://ladystore.vercel.app", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" }
});
assert.equal(preflight.status, 204, "CORS preflight must return HTTP 204");
assert.equal(preflight.headers.get("access-control-allow-origin"), "*", "CORS must allow the storefront origin");
const login = await request("/admin/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ password: "invalid-smoke-test-password-2026" })
});
assert.equal(login.status, 401, "Invalid admin password must be rejected with HTTP 401");
console.log("LADY STORE smoke tests passed: health, settings, products, CORS, admin auth rejection.");
