const PAGE_SIZE = 4;
let currentPage = 1;
let currentQuery = "";
let selectedProduct = null;

const productsList = document.getElementById("products-list");
const pagination = document.getElementById("pagination");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const addModalElement = document.getElementById("addProductModal");
const addModal = new bootstrap.Modal(addModalElement);
const modalTitle = document.getElementById("modal-product-title");
const modalImage = document.getElementById("modal-product-image");
const modalDescription = document.getElementById("modal-product-description");
const modalPrice = document.getElementById("modal-product-price");
const quantityInput = document.getElementById("product-quantity");
const modalTotal = document.getElementById("modal-total");
const confirmAddButton = document.getElementById("confirm-add-product");
const adminTable = document.getElementById("admin-table-body");
const productForm = document.getElementById("product-form");
const productIdInput = document.getElementById("product-id");
const resetFormButton = document.getElementById("reset-product-form");

function productCard(product) {
  return `
    <div class="col-sm-12 col-md-6 col-lg-3 mb-4">
      <div class="card product-card h-100">
        <img src="${product.image}" class="card-img-top" alt="${product.title}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <h5 class="card-title mb-1">${product.title}</h5>
            <span class="badge text-bg-light">${product.category}</span>
          </div>
          <p class="card-text text-muted mb-2">${product.description}</p>
          <p class="fw-bold mb-2">${formatCurrency(product.price)}</p>
          <p class="small text-muted mb-3">Stock: ${product.stock}</p>
          <button class="btn btn-outline-primary mt-auto" data-add-id="${product.id}">
            Agregar
          </button>
        </div>
      </div>
    </div>
  `;
}

async function renderProducts() {
  productsList.innerHTML = `
    <div class="col-12 text-center py-5">
      <div class="spinner-border" role="status"></div>
      <p class="mt-2">Cargando productos...</p>
    </div>
  `;

  try {
    const result = await fetchProducts(currentPage, PAGE_SIZE, currentQuery);
    currentPage = result.page;

    if (result.items.length === 0) {
      productsList.innerHTML = `
        <div class="col-12">
          <div class="empty-state p-4 text-center">
            No se encontraron productos.
          </div>
        </div>
      `;
    } else {
      productsList.innerHTML = result.items.map(productCard).join("");
    }

    renderPagination(result.page, result.totalPages);
    renderAdminTable();
  } catch (error) {
    productsList.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger">No se pudieron cargar los productos.</div>
      </div>
    `;
  }
}

function renderPagination(page, totalPages) {
  let html = `
    <li class="page-item ${page === 1 ? "disabled" : ""}">
      <button class="page-link" data-page="${page - 1}">Anterior</button>
    </li>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <li class="page-item ${i === page ? "active" : ""}">
        <button class="page-link" data-page="${i}">${i}</button>
      </li>
    `;
  }

  html += `
    <li class="page-item ${page === totalPages ? "disabled" : ""}">
      <button class="page-link" data-page="${page + 1}">Siguiente</button>
    </li>
  `;

  pagination.innerHTML = html;
}

async function openAddModal(productId) {
  const allProducts = await fetchAllProducts();
  selectedProduct = allProducts.find((product) => product.id === productId);
  if (!selectedProduct) return;

  modalTitle.textContent = selectedProduct.title;
  modalImage.src = selectedProduct.image;
  modalImage.alt = selectedProduct.title;
  modalDescription.textContent = selectedProduct.description;
  modalPrice.textContent = formatCurrency(selectedProduct.price);
  quantityInput.value = 1;
  updateModalTotal();
  addModal.show();
}

function updateModalTotal() {
  if (!selectedProduct) return;
  const quantity = Math.max(1, Number(quantityInput.value));
  modalTotal.textContent = formatCurrency(selectedProduct.price * quantity);
}

async function renderAdminTable() {
  const products = await fetchAllProducts();
  adminTable.innerHTML = products
    .map(
      (product) => `
        <tr>
          <td><img src="${product.image}" alt="${product.title}" class="table-product-img"></td>
          <td>${product.title}</td>
          <td>${product.category}</td>
          <td>${formatCurrency(product.price)}</td>
          <td>${product.stock}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-secondary" data-edit-id="${product.id}">Editar</button>
            <button class="btn btn-sm btn-outline-danger" data-delete-id="${product.id}">Eliminar</button>
          </td>
        </tr>
      `
    )
    .join("");
}

async function fillProductForm(productId) {
  const products = await fetchAllProducts();
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  productIdInput.value = product.id;
  productForm.title.value = product.title;
  productForm.description.value = product.description;
  productForm.category.value = product.category;
  productForm.price.value = product.price;
  productForm.stock.value = product.stock;
  productForm.image.value = product.image;
  productForm.querySelector("button[type='submit']").textContent = "Actualizar producto";
}

function resetProductForm() {
  productForm.reset();
  productIdInput.value = "";
  productForm.querySelector("button[type='submit']").textContent = "Crear producto";
}

productsList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-id]");
  if (button) openAddModal(button.dataset.addId);
});

pagination.addEventListener("click", (event) => {
  const button = event.target.closest("[data-page]");
  if (!button || button.parentElement.classList.contains("disabled")) return;
  currentPage = Number(button.dataset.page);
  renderProducts();
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  currentQuery = searchInput.value;
  currentPage = 1;
  renderProducts();
});

quantityInput.addEventListener("input", updateModalTotal);

confirmAddButton.addEventListener("click", () => {
  if (!selectedProduct) return;
  addToCart(selectedProduct, quantityInput.value);
  addModal.hide();
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const product = {
    title: productForm.title.value.trim(),
    description: productForm.description.value.trim(),
    category: productForm.category.value.trim(),
    price: Number(productForm.price.value),
    stock: Number(productForm.stock.value),
    image: productForm.image.value.trim(),
  };

  if (productIdInput.value) {
    await updateProduct(productIdInput.value, product);
  } else {
    await createProduct(product);
  }

  resetProductForm();
  renderProducts();
});

resetFormButton.addEventListener("click", resetProductForm);

adminTable.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-id]");
  const deleteButton = event.target.closest("[data-delete-id]");

  if (editButton) {
    fillProductForm(editButton.dataset.editId);
  }

  if (deleteButton) {
    const ok = confirm("¿Seguro que deseas eliminar este producto?");
    if (!ok) return;
    await deleteProduct(deleteButton.dataset.deleteId);
    renderProducts();
  }
});

renderProducts();
