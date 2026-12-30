
/*
 * StockWise - Product Management
 * Feature: Product CRUD, Search & Filters, Category Integration
 * Description: Handles product creation, display, editing,
 * deletion, searching and filtering using category IDs.
 */

import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  subscribeToProducts
} from "./productStore.js";

import {
  getCategories,
  getCategoryById,
  subscribeToCategories
} from "./categoryStore.js";

let editingProductId = null;

const productForm = document.querySelector("#product-form");
const productTableBody = document.querySelector("#product-table-body");
const formTitle = document.querySelector("#form-title");
const formFeedback = document.querySelector("#form-feedback");

const productSearch = document.querySelector("#product-search");
const categoryFilter = document.querySelector("#category-filter");
const stockFilter = document.querySelector("#stock-filter");

const productFields = {
  id: document.querySelector("#product-id"),
  name: document.querySelector("#product-name"),
  sku: document.querySelector("#product-sku"),
  category: document.querySelector("#product-category"),
  price: document.querySelector("#product-price"),
  quantity: document.querySelector("#product-quantity"),
  reorderLevel: document.querySelector("#product-reorder-level")
};

// Generate a unique identifier for each product.
function generateProductId() {
  return crypto.randomUUID();
}

// Determine the stock status of a product.
function getStockStatus(product) {
  if (product.quantity === 0) return "out-of-stock";
  if (product.quantity <= product.reorderLevel) return "low-stock";
  return "in-stock";
}

// Display a readable stock status.
function getStockLabel(status) {
  const labels = {
    "in-stock": "In stock",
    "low-stock": "Low stock",
    "out-of-stock": "Out of stock"
  };

  return labels[status];
}

// Format prices in Kenyan shillings.
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES"
  }).format(amount);
}

// Escape user-provided text before inserting it into HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

// Populate the product form category dropdown.
function updateProductCategoryOptions() {
  const selectedCategory = productFields.category.value;
  const categories = getCategories();

  productFields.category.innerHTML = `
    <option value="">Select a category</option>

    ${categories.map((category) => `
      <option value="${escapeHTML(category.id)}">
        ${escapeHTML(category.name)}
      </option>
    `).join("")}
  `;

  const categoryStillExists = categories.some((category) => {
    return category.id === selectedCategory;
  });

  productFields.category.value = categoryStillExists
    ? selectedCategory
    : "";
}

// Populate the product category filter.
function updateCategoryFilter() {
  const selectedCategory = categoryFilter.value;

  const categories = getCategories();

  categoryFilter.innerHTML = `
    <option value="all">All categories</option>

    ${categories.map((category) => `
      <option value="${escapeHTML(category.id)}">
        ${escapeHTML(category.name)}
      </option>
    `).join("")}
  `;

  const categoryStillExists = categories.some((category) => {
    return category.id === selectedCategory;
  });

  categoryFilter.value = categoryStillExists
    ? selectedCategory
    : "all";
}

// Filter products by search term, category and stock status.
function filterProducts(products) {
  const searchTerm = productSearch.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const selectedStockStatus = stockFilter.value;

  return products.filter((product) => {
    const category = getCategoryById(product.categoryId);
    const categoryName = category?.name || "";

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm) ||
      product.sku.toLowerCase().includes(searchTerm) ||
      categoryName.toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "all" ||
      product.categoryId === selectedCategory;

    const matchesStockStatus =
      selectedStockStatus === "all" ||
      getStockStatus(product) === selectedStockStatus;

    return matchesSearch && matchesCategory && matchesStockStatus;
  });
}

// Display products matching the active filters.
function renderProducts() {
  const allProducts = getProducts();

  updateCategoryFilter();

  const filteredProducts = filterProducts(allProducts);

  if (allProducts.length === 0) {
    productTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-cell">
          No products yet. Add your first product.
        </td>
      </tr>
    `;

    return;
  }

  if (filteredProducts.length === 0) {
    productTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-cell">
          No products match your search or filters.
        </td>
      </tr>
    `;

    return;
  }

  productTableBody.innerHTML = filteredProducts.map((product) => {
    const status = getStockStatus(product);
    const category = getCategoryById(product.categoryId);

    return `
      <tr>
        <td class="product-name">${escapeHTML(product.name)}</td>
        <td>${escapeHTML(product.sku)}</td>
        <td>${escapeHTML(category?.name || "Unknown category")}</td>
        <td>${formatCurrency(product.price)}</td>
        <td>${product.quantity}</td>
        <td>
          <span class="stock-badge ${status}">
            ${getStockLabel(status)}
          </span>
        </td>
        <td>
          <div class="row-actions">
            <button
              type="button"
              class="small-button"
              data-action="edit"
              data-id="${product.id}"
            >
              Edit
            </button>

            <button
              type="button"
              class="small-button"
              data-action="delete"
              data-id="${product.id}"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// Display the product form.
function openProductForm(product = null) {
  productForm.hidden = false;
  productForm.reset();

  formFeedback.textContent = "";

  updateProductCategoryOptions();

  if (product) {
    editingProductId = product.id;
    formTitle.textContent = "Edit product";

    productFields.id.value = product.id;
    productFields.name.value = product.name;
    productFields.sku.value = product.sku;
    productFields.category.value = product.categoryId;
    productFields.price.value = product.price;
    productFields.quantity.value = product.quantity;
    productFields.reorderLevel.value = product.reorderLevel;
  } else {
    editingProductId = null;
    formTitle.textContent = "Add a product";
    productFields.reorderLevel.value = 5;
  }

  productForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  productFields.name.focus();
}

// Close and reset the product form.
function closeProductForm() {
  productForm.reset();
  productForm.hidden = true;
  editingProductId = null;
  formFeedback.textContent = "";
  formTitle.textContent = "Add a product";
}

// Check whether the submitted SKU already exists.
function skuAlreadyExists(sku, currentId = null) {
  return getProducts().some((product) => {
    return product.sku.toLowerCase() === sku.toLowerCase()
      && product.id !== currentId;
  });
}

// Create or update a product.
function saveProduct(event) {
  event.preventDefault();

  const product = {
    id: editingProductId || generateProductId(),
    name: productFields.name.value.trim(),
    sku: productFields.sku.value.trim(),
    categoryId: productFields.category.value,
    price: Number(productFields.price.value),
    quantity: Number(productFields.quantity.value),
    reorderLevel: Number(productFields.reorderLevel.value)
  };

  if (
    !product.name ||
    !product.sku ||
    !product.categoryId ||
    !getCategoryById(product.categoryId) ||
    !Number.isFinite(product.price) ||
    !Number.isFinite(product.quantity) ||
    !Number.isFinite(product.reorderLevel) ||
    product.price < 0 ||
    product.quantity < 0 ||
    product.reorderLevel < 0
  ) {
    formFeedback.textContent =
      "Please enter valid product information and select a category.";

    return;
  }

  if (skuAlreadyExists(product.sku, editingProductId)) {
    formFeedback.textContent = "This SKU already exists.";
    return;
  }

  if (editingProductId) {
    updateProduct(product);
  } else {
    addProduct(product);
  }

  renderProducts();
  closeProductForm();
}

// Edit an existing product.
function editProduct(id) {
  const product = getProducts().find((item) => item.id === id);

  if (product) {
    openProductForm(product);
  }
}

// Delete a product.
function deleteProductFromCatalogue(id) {
  const product = getProducts().find((item) => item.id === id);

  if (!product) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete "${product.name}"?`
  );

  if (!confirmed) return;

  deleteProduct(id);
  renderProducts();
}

// Handle edit and delete button clicks.
function handleTableActions(event) {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "edit") editProduct(id);
  if (action === "delete") deleteProductFromCatalogue(id);
}

// Initialize product management and filtering.
// Initialize product management and filtering.
export function initProducts() {
  document.querySelector("#quick-add-button")
    ?.addEventListener("click", () => openProductForm());

  document.querySelector("#add-product-button")
    ?.addEventListener("click", () => openProductForm());

  document.querySelector("#close-form")
    ?.addEventListener("click", closeProductForm);

  document.querySelector("#cancel-form")
    ?.addEventListener("click", closeProductForm);

  productForm.addEventListener("submit", saveProduct);

  productTableBody.addEventListener("click", handleTableActions);

  productSearch.addEventListener("input", renderProducts);
  categoryFilter.addEventListener("change", renderProducts);
  stockFilter.addEventListener("change", renderProducts);

  // Refresh the product table whenever product data changes.
  subscribeToProducts(renderProducts);

  // Refresh category-related controls when categories change.
  subscribeToCategories(() => {
    updateProductCategoryOptions();
    renderProducts();
  });

  updateProductCategoryOptions();
  renderProducts();
}
