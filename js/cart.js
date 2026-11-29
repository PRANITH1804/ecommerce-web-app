// Cart logic only: no DOM code here, so it is easy to test and reuse.
const CART_STORAGE_KEY = "shopease_cart_v1";
const SHIPPING_FEE = 49;
const FREE_SHIPPING_ABOVE = 999;

class Cart {
  // `storage` is any object with getItem/setItem (e.g. window.localStorage). It can be null.
  constructor(storage) {
    this.storage = storage;
    this.items = [];
    this.load();
  }

  load() {
    try {
      const raw = this.storage ? this.storage.getItem(CART_STORAGE_KEY) : null;
      const parsed = raw ? JSON.parse(raw) : [];
      this.items = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      this.items = [];
    }
  }

  save() {
    try {
      if (this.storage) this.storage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
    } catch (err) {
      // Storage can be full or blocked; the cart still works for this session.
    }
  }

  add(product, qty = 1) {
    const existing = this.items.find((item) => item.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      this.items.push({ id: product.id, name: product.name, price: product.price, icon: product.icon, qty });
    }
    this.save();
  }

  setQty(id, qty) {
    if (qty <= 0) return this.remove(id);
    const item = this.items.find((i) => i.id === id);
    if (item) {
      item.qty = qty;
      this.save();
    }
  }

  remove(id) {
    this.items = this.items.filter((item) => item.id !== id);
    this.save();
  }

  clear() {
    this.items = [];
    this.save();
  }

  get count() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  }

  get subtotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  get shipping() {
    if (this.subtotal === 0 || this.subtotal >= FREE_SHIPPING_ABOVE) return 0;
    return SHIPPING_FEE;
  }

  get total() {
    return this.subtotal + this.shipping;
  }
}

if (typeof module !== "undefined") module.exports = { Cart, SHIPPING_FEE, FREE_SHIPPING_ABOVE, CART_STORAGE_KEY };
