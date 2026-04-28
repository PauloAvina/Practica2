const cartContainer = document.getElementById("cart-items");
const summaryContainer = document.getElementById("cart-summary");
const clearCartButton = document.getElementById("clear-cart");
const payButton = document.getElementById("pay-cart");

function cartItemTemplate(item) {
  const subtotal = item.price * item.quantity;
  return `
    <div class="row align-items-center border rounded p-3 mb-3 bg-white">
      <div class="col-3 col-md-2">
        <img src="${item.image}" class="img-fluid rounded cart-img" alt="${item.title}">
      </div>
      <div class="col-9 col-md-10">
        <div class="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div>
            <strong>${item.title}</strong>
            <div class="small text-muted">${item.description}</div>
            <div class="small text-muted">Precio unitario: ${formatCurrency(item.price)}</div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-danger" data-action="decrease" data-id="${item.id}">-</button>
            <input class="form-control form-control-sm text-center" value="${item.quantity}" min="1" type="number" style="width:70px" data-action="manual" data-id="${item.id}">
            <button class="btn btn-sm btn-success" data-action="increase" data-id="${item.id}">+</button>
            <button class="btn btn-sm btn-outline-danger" data-action="remove" data-id="${item.id}">Eliminar</button>
          </div>
        </div>
        <div class="mt-2 text-end fw-bold">Subtotal: ${formatCurrency(subtotal)}</div>
      </div>
    </div>
  `;
}

function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-state p-4 text-center">
        <h5>Tu carrito esta vacio</h5>
        <p class="mb-3 text-muted">Agrega productos desde la tienda para verlos aqui.</p>
        <a href="index.html" class="btn btn-primary">Ir a la tienda</a>
      </div>
    `;
    summaryContainer.innerHTML = `
      <div class="text-muted text-center">No hay productos para calcular.</div>
    `;
    clearCartButton.disabled = true;
    payButton.disabled = true;
    updateCartBadge();
    return;
  }

  clearCartButton.disabled = false;
  payButton.disabled = false;
  cartContainer.innerHTML = cart.map(cartItemTemplate).join("");

  const summaryRows = cart
    .map(
      (item) => `
        <div class="d-flex justify-content-between small mb-2">
          <span>${item.title} x ${item.quantity}</span>
          <span>${formatCurrency(item.price * item.quantity)}</span>
        </div>
      `
    )
    .join("");

  summaryContainer.innerHTML = `
    ${summaryRows}
    <hr>
    <div class="d-flex justify-content-between fw-bold fs-5">
      <span>Total</span>
      <span>${formatCurrency(getCartTotal())}</span>
    </div>
  `;
  updateCartBadge();
}

cartContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  const item = getCart().find((product) => product.id === id);
  if (!item) return;

  if (action === "increase") updateQuantity(id, item.quantity + 1);
  if (action === "decrease") updateQuantity(id, item.quantity - 1);
  if (action === "remove") removeFromCart(id);

  renderCart();
});

cartContainer.addEventListener("change", (event) => {
  const input = event.target.closest("input[data-action='manual']");
  if (!input) return;
  updateQuantity(input.dataset.id, Math.max(1, Number(input.value)));
  renderCart();
});

clearCartButton.addEventListener("click", () => {
  clearCart();
  renderCart();
});

payButton.addEventListener("click", () => {
  const order = createOrderFromCart();
  if (!order) return;
  alert(`Pedido ${order.id} generado correctamente.`);
  window.location.href = "orders.html";
});

renderCart();
