const ordersContainer = document.getElementById("orders-container");

function orderTemplate(order) {
  const items = order.items
    .map(
      (item) => `
        <li>${item.title} x ${item.quantity} - ${formatCurrency(item.price * item.quantity)}</li>
      `
    )
    .join("");

  return `
    <div class="card p-3 mb-3">
      <div class="row g-3 align-items-start">
        <div class="col-auto">
          <img src="${order.items[0].image}" class="img-fluid rounded" style="width:130px;height:130px;object-fit:contain;background:#f5f5f5" alt="Pedido ${order.id}">
        </div>
        <div class="col">
          <h5 class="mb-2">Pedido ${order.id}</h5>
          <p class="mb-1">Fecha: ${order.date}</p>
          <p class="mb-1 fw-bold">Total: ${formatCurrency(order.total)}</p>
          <ul class="mb-0 small">${items}</ul>
        </div>
      </div>
    </div>
  `;
}

function renderOrders() {
  const orders = getOrders();

  if (orders.length === 0) {
    ordersContainer.innerHTML = `
      <div class="empty-state p-4 text-center">
        <h5>No tienes pedidos guardados</h5>
        <p class="text-muted mb-3">Cuando presiones Pagar en el carrito se generara un pedido aqui.</p>
        <a href="index.html" class="btn btn-primary">Volver a la tienda</a>
      </div>
    `;
    return;
  }

  ordersContainer.innerHTML = orders.map(orderTemplate).join("");
}

renderOrders();
