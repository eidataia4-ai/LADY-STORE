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
const productData = await products.json();
assert.ok(Array.isArray(productData.products), "Products response must contain a products array");
if (process.env.LADY_TEST_WRITE === "1") {
  const product = productData.products.find(p => Number(p.stock) > 0);
  assert.ok(product, "QA database must have at least one product in stock");
  const beforeStock = Number(product.stock);
  const phone = "01012345678";
  const orderResponse = await request("/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_name: "LADY STORE QA",
      phone,
      address: "عنوان تجريبي لاختبار الطلب",
      notes: "طلب اختبار آلي على قاعدة QA المنفصلة",
      items: [{
        product_id: product.id,
        quantity: 1,
        size: Array.isArray(product.sizes) ? (product.sizes[0] || "") : "",
        color: Array.isArray(product.colors) ? (product.colors[0] || "") : ""
      }]
    })
  });
  const orderText = await orderResponse.text();
  let orderPayload = {};
  try { orderPayload = JSON.parse(orderText); } catch {}
  console.log("QA order response:", orderResponse.status, orderText.slice(0, 1200));
  assert.equal(orderResponse.status, 201, "Order creation must return HTTP 201");
  assert.ok(orderPayload.order?.order_number, "Created order must have an order number");
  assert.equal(Number(orderPayload.order.total), Number(orderPayload.order.subtotal) + Number(orderPayload.order.delivery_fee), "Order total must include delivery");
  const afterProducts = await (await request("/products")).json();
  const afterProduct = afterProducts.products.find(p => p.id === product.id);
  assert.equal(Number(afterProduct.stock), beforeStock - 1, "Creating an order must deduct stock");
  const track = await request("/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: String(orderPayload.order.order_number), phone })
  });
  assert.equal(track.status, 200, "Tracking a newly created order must return HTTP 200");
  const tracked = await track.json();
  assert.equal(String(tracked.order_number), String(orderPayload.order.order_number), "Tracking must return the created order");
  assert.equal(tracked.status, "new", "New order must start with new status");
}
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
const protectedOrders = await request("/admin/orders");
assert.equal(protectedOrders.status, 401, "Admin orders must reject unauthenticated access");
console.log("LADY STORE smoke tests passed: health, settings, products, CORS, invalid admin login rejection" + (process.env.LADY_TEST_WRITE === "1" ? ", order creation, stock deduction, delivery total, order tracking." : "."));
