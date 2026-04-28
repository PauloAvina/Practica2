const CART_KEY = "vinilos_cart";
const ORDERS_KEY = "vinilos_orders";

function parseStorage(key, fallback) {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch (error) {
    console.warn("No se pudo leer sessionStorage:", error);
    return fallback;
  }
}

function saveStorage(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

function getCart() {
  return parseStorage(CART_KEY, []);
}

function saveCart(cart) {
  saveStorage(CART_KEY, cart);
  updateCartBadge();
}

function addToCart(product, quantity = 1) {
  const cart = getCart();
  const cleanQuantity = Math.max(1, Number(quantity));
  const found = cart.find((item) => item.id === product.id);

  if (found) {
    found.quantity += cleanQuantity;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      description: product.description,
      price: Number(product.price),
      image: product.image,
      quantity: cleanQuantity,
    });
  }

  saveCart(cart);
}

function updateQuantity(productId, quantity) {
  const cleanQuantity = Number(quantity);
  let cart = getCart();

  if (cleanQuantity <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  } else {
    cart = cart.map((item) =>
      item.id === productId ? { ...item, quantity: cleanQuantity } : item
    );
  }

  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + Number(item.quantity), 0);
}

function getCartTotal() {
  return getCart().reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(Number(amount));
}

function updateCartBadge() {
  const badge = document.querySelector("[data-cart-count]");
  if (badge) {
    badge.textContent = getCartCount();
  }
}

function getOrders() {
  return parseStorage(ORDERS_KEY, []);
}

function createOrderFromCart() {
  const cart = getCart();
  if (cart.length === 0) return null;

  const order = {
    id: `ORD-${Date.now()}`,
    date: new Date().toLocaleDateString("es-MX"),
    items: cart,
    total: getCartTotal(),
  };

  const orders = getOrders();
  orders.unshift(order);
  saveStorage(ORDERS_KEY, orders);
  clearCart();
  return order;
}

document.addEventListener("DOMContentLoaded", updateCartBadge);
