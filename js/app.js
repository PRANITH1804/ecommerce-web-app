// UI layer: renders products and the cart, and wires up all user interactions.
(() => {
  "use strict";

  // ---------- Helpers ----------
  const $ = (selector) => document.querySelector(selector);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

  // Tiny helper to build DOM nodes safely (uses text nodes, never innerHTML with data).
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "class") node.className = value;
      else if (key === "dataset") Object.assign(node.dataset, value);
      else node.setAttribute(key, value);
    }
    children.flat().forEach((child) => node.append(child));
    return node;
  }

  function getStorage() {
    try {
      const storage = window.localStorage;
      storage.getItem("probe");
      return storage;
    } catch (err) {
      return null; // Storage blocked: the cart still works, it just won't persist.
    }
  }

  function openDialog(dialog) {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  // ---------- State ----------
  const cart = new Cart(getStorage());
  const state = { query: "", category: "All", sort: "featured" };

  // ---------- Elements ----------
  const grid = $("#product-grid");
  const emptyState = $("#empty-state");
  const resultCount = $("#result-count");
  const categorySelect = $("#category");
  const sortSelect = $("#sort");
  const searchInput = $("#search");
  const cartPanel = $("#cart-panel");
  const overlay = $("#overlay");
  const cartItemsList = $("#cart-items");
  const cartEmpty = $("#cart-empty");
  const checkoutBtn = $("#checkout-btn");
  const checkoutDialog = $("#checkout-dialog");
  const checkoutForm = $("#checkout-form");
  const confirmation = $("#confirmation");

  // ---------- Products ----------
  function getVisibleProducts() {
    const query = state.query.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const inCategory = state.category === "All" || product.category === state.category;
      const matches =
        !query || product.name.toLowerCase().includes(query) || product.description.toLowerCase().includes(query);
      return inCategory && matches;
    });

    if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }

  function renderProducts() {
    const products = getVisibleProducts();
    grid.replaceChildren(
      ...products.map((product) =>
        el(
          "article",
          { class: "card" },
          el("div", { class: "card-icon", "aria-hidden": "true" }, product.icon),
          el("h3", {}, product.name),
          el("p", { class: "muted" }, product.description),
          el("p", { class: "meta" }, `${product.category} · ⭐ ${product.rating}`),
          el(
            "div",
            { class: "card-footer" },
            el("strong", {}, formatMoney(product.price)),
            el("button", { class: "btn small", type: "button", dataset: { add: product.id } }, "Add to cart")
          )
        )
      )
    );
    emptyState.hidden = products.length > 0;
    resultCount.textContent = `${products.length} product${products.length === 1 ? "" : "s"}`;
  }

  function renderCategoryOptions() {
    const categories = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    categorySelect.replaceChildren(...categories.map((name) => el("option", { value: name }, name)));
  }

  // ---------- Cart ----------
  function renderCart() {
    $("#cart-count").textContent = cart.count;

    cartItemsList.replaceChildren(
      ...cart.items.map((item) =>
        el(
          "li",
          { class: "cart-item" },
          el("span", { class: "item-icon", "aria-hidden": "true" }, item.icon),
          el(
            "div",
            { class: "item-info" },
            el("strong", {}, item.name),
            el("span", { class: "muted" }, formatMoney(item.price)),
            el(
              "div",
              { class: "qty" },
              el("button", { class: "icon-btn", type: "button", "aria-label": `Decrease ${item.name}`, dataset: { action: "dec", id: item.id } }, "−"),
              el("span", {}, String(item.qty)),
              el("button", { class: "icon-btn", type: "button", "aria-label": `Increase ${item.name}`, dataset: { action: "inc", id: item.id } }, "+")
            )
          ),
          el(
            "div",
            { class: "item-side" },
            el("strong", {}, formatMoney(item.price * item.qty)),
            el("button", { class: "link-btn", type: "button", dataset: { action: "remove", id: item.id } }, "Remove")
          )
        )
      )
    );

    cartEmpty.hidden = cart.items.length > 0;
    checkoutBtn.disabled = cart.items.length === 0;
    $("#subtotal").textContent = formatMoney(cart.subtotal);
    $("#shipping").textContent = cart.shipping === 0 ? "Free" : formatMoney(cart.shipping);
    $("#total").textContent = formatMoney(cart.total);

    const hint = $("#shipping-hint");
    const remaining = FREE_SHIPPING_ABOVE - cart.subtotal;
    hint.hidden = cart.subtotal === 0 || remaining <= 0;
    if (!hint.hidden) hint.textContent = `Add ${formatMoney(remaining)} more for free shipping.`;
  }

  function openCart() {
    cartPanel.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
  }

  function closeCart() {
    cartPanel.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
  }

  // ---------- Checkout ----------
  function clearErrors() {
    checkoutForm.querySelectorAll(".error").forEach((node) => (node.textContent = ""));
  }

  function showErrors(errors) {
    clearErrors();
    for (const [field, message] of Object.entries(errors)) {
      const node = checkoutForm.querySelector(`.error[data-for="${field}"]`);
      if (node) node.textContent = message;
    }
    const firstInvalid = checkoutForm.querySelector(`[name="${Object.keys(errors)[0]}"]`);
    if (firstInvalid) firstInvalid.focus();
  }

  function openCheckout() {
    if (cart.items.length === 0) return;
    checkoutForm.reset();
    clearErrors();
    $("#checkout-total").textContent = formatMoney(cart.total);
    checkoutForm.hidden = false;
    confirmation.hidden = true;
    closeCart();
    openDialog(checkoutDialog);
  }

  function placeOrder(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(checkoutForm).entries());
    const errors = validateCheckout(data);
    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      return;
    }

    const orderId = "SE" + Date.now().toString(36).toUpperCase();
    $("#confirm-name").textContent = data.name.trim();
    $("#confirm-id").textContent = orderId;
    $("#confirm-total").textContent = formatMoney(cart.total);
    checkoutForm.hidden = true;
    confirmation.hidden = false;
    cart.clear();
    renderCart();
  }

  // ---------- Events ----------
  searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderProducts();
  });
  categorySelect.addEventListener("change", (e) => {
    state.category = e.target.value;
    renderProducts();
  });
  sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  // Event delegation: one listener handles every "Add to cart" button.
  grid.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-add]");
    if (!button) return;
    const product = PRODUCTS.find((p) => p.id === Number(button.dataset.add));
    if (product) {
      cart.add(product);
      renderCart();
    }
  });

  cartItemsList.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    const item = cart.items.find((i) => i.id === id);
    if (!item) return;
    if (button.dataset.action === "inc") cart.setQty(id, item.qty + 1);
    else if (button.dataset.action === "dec") cart.setQty(id, item.qty - 1);
    else if (button.dataset.action === "remove") cart.remove(id);
    renderCart();
  });

  $("#cart-btn").addEventListener("click", openCart);
  $("#close-cart").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });
  $("#clear-btn").addEventListener("click", () => {
    cart.clear();
    renderCart();
  });
  checkoutBtn.addEventListener("click", openCheckout);
  checkoutForm.addEventListener("submit", placeOrder);
  $("#cancel-checkout").addEventListener("click", () => closeDialog(checkoutDialog));
  $("#continue-btn").addEventListener("click", () => closeDialog(checkoutDialog));

  // ---------- Init ----------
  renderCategoryOptions();
  renderProducts();
  renderCart();
})();
