// Run with: node tests/cart.test.js
const assert = require("assert");
const { Cart, SHIPPING_FEE, FREE_SHIPPING_ABOVE } = require("../js/cart.js");
const { validateCheckout } = require("../js/validators.js");

// A tiny in-memory stand-in for localStorage.
function fakeStorage() {
  const data = {};
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; } };
}

const pen = { id: 1, name: "Pen", price: 100, icon: "🖊️" };
const bag = { id: 2, name: "Bag", price: 900, icon: "🎒" };
let passed = 0;
function test(name, fn) { fn(); passed += 1; console.log("  ok -", name); }

console.log("Cart");
test("adds a product and merges duplicates", () => {
  const cart = new Cart(fakeStorage());
  cart.add(pen); cart.add(pen);
  assert.strictEqual(cart.items.length, 1);
  assert.strictEqual(cart.count, 2);
});
test("calculates subtotal", () => {
  const cart = new Cart(fakeStorage());
  cart.add(pen, 2); cart.add(bag);
  assert.strictEqual(cart.subtotal, 1100);
});
test("charges shipping below the free-shipping limit", () => {
  const cart = new Cart(fakeStorage());
  cart.add(pen);
  assert.strictEqual(cart.shipping, SHIPPING_FEE);
  assert.strictEqual(cart.total, 100 + SHIPPING_FEE);
});
test("free shipping at or above the limit", () => {
  const cart = new Cart(fakeStorage());
  cart.add({ id: 3, name: "Big", price: FREE_SHIPPING_ABOVE, icon: "📦" });
  assert.strictEqual(cart.shipping, 0);
});
test("no shipping charge for an empty cart", () => {
  assert.strictEqual(new Cart(fakeStorage()).total, 0);
});
test("setQty updates and removes at zero", () => {
  const cart = new Cart(fakeStorage());
  cart.add(pen);
  cart.setQty(1, 5);
  assert.strictEqual(cart.count, 5);
  cart.setQty(1, 0);
  assert.strictEqual(cart.items.length, 0);
});
test("remove and clear work", () => {
  const cart = new Cart(fakeStorage());
  cart.add(pen); cart.add(bag);
  cart.remove(1);
  assert.strictEqual(cart.items.length, 1);
  cart.clear();
  assert.strictEqual(cart.count, 0);
});
test("persists to storage and reloads", () => {
  const storage = fakeStorage();
  new Cart(storage).add(pen, 3);
  assert.strictEqual(new Cart(storage).count, 3);
});
test("survives corrupted storage and a missing storage", () => {
  const bad = { getItem: () => "{not json", setItem: () => {} };
  assert.strictEqual(new Cart(bad).count, 0);
  const cart = new Cart(null);
  cart.add(pen);
  assert.strictEqual(cart.count, 1);
});

console.log("Checkout validation");
const valid = { name: "Pranith N", email: "me@example.com", phone: "9876543210", address: "12, Main Street, Ambattur", city: "Chennai", pincode: "600053" };
test("accepts valid details", () => assert.deepStrictEqual(validateCheckout(valid), {}));
test("rejects an empty form", () => assert.strictEqual(Object.keys(validateCheckout({})).length, 6));
test("rejects a bad email", () => assert.ok(validateCheckout({ ...valid, email: "nope" }).email));
test("rejects a phone that starts with 1 or is too short", () => {
  assert.ok(validateCheckout({ ...valid, phone: "1234567890" }).phone);
  assert.ok(validateCheckout({ ...valid, phone: "98765" }).phone);
});
test("rejects a bad pincode", () => assert.ok(validateCheckout({ ...valid, pincode: "0123" }).pincode));

console.log(`\n${passed} tests passed`);
