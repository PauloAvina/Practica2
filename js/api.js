const PRODUCTS_OVERRIDE_KEY = "vinilos_products_override";
const API_PRODUCTS_URL = "/api/products";
const LOCAL_PRODUCTS_URL = "./data/products.json";

function getStoredProductsOverride() {
  try {
    return JSON.parse(sessionStorage.getItem(PRODUCTS_OVERRIDE_KEY));
  } catch (error) {
    return null;
  }
}

function saveProductsOverride(products) {
  sessionStorage.setItem(PRODUCTS_OVERRIDE_KEY, JSON.stringify(products));
}

async function getLocalProducts() {
  const override = getStoredProductsOverride();
  if (override) return override;

  const response = await fetch(LOCAL_PRODUCTS_URL);
  if (!response.ok) throw new Error("No se pudieron cargar los productos locales");
  const products = await response.json();
  saveProductsOverride(products);
  return products;
}

function paginateProducts(products, page = 1, limit = 4, query = "") {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? products.filter((product) =>
        `${product.title} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(q)
      )
    : products;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const validPage = Math.min(Math.max(Number(page), 1), totalPages);
  const start = (validPage - 1) * limit;

  return {
    items: filtered.slice(start, start + limit),
    total,
    page: validPage,
    limit,
    totalPages,
  };
}

async function fetchProducts(page = 1, limit = 4, query = "") {
  const params = new URLSearchParams({ page, limit, q: query });

  try {
    const response = await fetch(`${API_PRODUCTS_URL}?${params.toString()}`);
    if (!response.ok) throw new Error("API no disponible");
    return await response.json();
  } catch (error) {
    const products = await getLocalProducts();
    return paginateProducts(products, page, limit, query);
  }
}

async function fetchAllProducts() {
  const result = await fetchProducts(1, 1000, "");
  return result.items;
}

async function createProduct(product) {
  try {
    const response = await fetch(API_PRODUCTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
    if (!response.ok) throw new Error("No se pudo crear en API");
    return await response.json();
  } catch (error) {
    const products = await getLocalProducts();
    const newProduct = {
      ...product,
      id: `vin-${Date.now()}`,
      price: Number(product.price),
      stock: Number(product.stock),
    };
    products.unshift(newProduct);
    saveProductsOverride(products);
    return newProduct;
  }
}

async function updateProduct(id, product) {
  try {
    const response = await fetch(`${API_PRODUCTS_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
    if (!response.ok) throw new Error("No se pudo actualizar en API");
    return await response.json();
  } catch (error) {
    const products = await getLocalProducts();
    const updated = products.map((item) =>
      item.id === id
        ? { ...item, ...product, price: Number(product.price), stock: Number(product.stock) }
        : item
    );
    saveProductsOverride(updated);
    return updated.find((item) => item.id === id);
  }
}

async function deleteProduct(id) {
  try {
    const response = await fetch(`${API_PRODUCTS_URL}/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("No se pudo eliminar en API");
    return true;
  } catch (error) {
    const products = await getLocalProducts();
    saveProductsOverride(products.filter((item) => item.id !== id));
    return true;
  }
}
