
/*
 * StockWise - Inventory Management
 * Feature: Inventory Movements
 * Description: Handles stock received, stock issued,
 * stock adjustments and inventory movement history.
 */

import {
  getProducts,
  updateProduct
} from "./productStore.js";

import {
  getCategories,
  getCategoryById
} from "./categoryStore.js";

import {
  getMovements,
  addMovement,
  subscribeToMovements
} from "./inventoryStore.js";

// Inventory interface elements.
const movementForm = document.querySelector("#movement-form");
const movementProduct = document.querySelector("#movement-product");
const movementType = document.querySelector("#movement-type");
const movementQuantity = document.querySelector("#movement-quantity");
const movementNotes = document.querySelector("#movement-notes");
const movementFeedback = document.querySelector("#movement-feedback");
const movementList = document.querySelector("#movement-list");

// Format monetary values in Kenyan shillings.
function formatDate(date) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

// Escape user-provided text before inserting HTML.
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

// Populate the product selection dropdown.
function renderProductOptions() {
  const selectedProduct = movementProduct.value;

  const products = getProducts();

  movementProduct.innerHTML = `
    <option value="">Select a product</option>

    ${products.map((product) => `
      <option value="${escapeHTML(product.id)}">
        ${escapeHTML(product.name)} (${escapeHTML(product.sku)})
      </option>
    `).join("")}
  `;

  if (products.some((product) => product.id === selectedProduct)) {
    movementProduct.value = selectedProduct;
  }
}

// Display movement history.
function renderMovements() {
  const movements = getMovements();

  if (movements.length === 0) {
    movementList.className = "empty-state";

    movementList.innerHTML = `
      <span class="empty-icon">⇄</span>
      <strong>No movements recorded</strong>
      <p>Stock-in and stock-out transactions will appear here.</p>
    `;

    return;
  }

  movementList.className = "movement-history";

  movementList.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Product</th>
            <th>Movement</th>
            <th>Quantity</th>
            <th>Previous stock</th>
            <th>New stock</th>
            <th>Notes</th>
          </tr>
        </thead>

        <tbody>
          ${movements.map((movement) => `
            <tr>
              <td>${formatDate(movement.createdAt)}</td>
              <td>${escapeHTML(movement.productName)}</td>
              <td>
                <span class="movement-badge ${movement.type}">
                  ${escapeHTML(movement.typeLabel)}
                </span>
              </td>
              <td>${movement.quantity}</td>
              <td>${movement.previousQuantity}</td>
              <td>${movement.newQuantity}</td>
              <td>${escapeHTML(movement.notes || "—")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

// Process a submitted inventory movement.
function saveMovement(event) {
  event.preventDefault();

  movementFeedback.textContent = "";

  const productId = movementProduct.value;
  const type = movementType.value;
  const quantity = Number(movementQuantity.value);
  const notes = movementNotes.value.trim();

  const product = getProducts().find((item) => {
    return item.id === productId;
  });

  if (!product) {
    movementFeedback.textContent = "Please select a valid product.";
    return;
  }

  if (!["stock-in", "stock-out", "adjustment"].includes(type)) {
    movementFeedback.textContent = "Please select a valid movement type.";
    return;
  }

  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    movementFeedback.textContent =
      "Please enter a valid whole-number quantity.";

    return;
  }

  if (type === "adjustment" && quantity === 0) {
    movementFeedback.textContent =
      "The adjusted stock quantity must be greater than zero.";

    return;
  }

  if (type !== "adjustment" && quantity === 0) {
    movementFeedback.textContent =
      "Movement quantity must be greater than zero.";

    return;
  }

  const previousQuantity = product.quantity;

  let newQuantity;

  if (type === "stock-in") {
    newQuantity = previousQuantity + quantity;
  } else if (type === "stock-out") {
    if (quantity > previousQuantity) {
      movementFeedback.textContent =
        "Insufficient stock. You cannot issue more units than available.";

      return;
    }

    newQuantity = previousQuantity - quantity;
  } else {
    newQuantity = quantity;
  }

  if (!Number.isSafeInteger(newQuantity)) {
    movementFeedback.textContent = "The resulting stock quantity is invalid.";
    return;
  }

  const movementLabels = {
    "stock-in": "Stock In",
    "stock-out": "Stock Out",
    "adjustment": "Stock Adjustment"
  };

  const movement = {
    id: crypto.randomUUID(),
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    type,
    typeLabel: movementLabels[type],
    quantity,
    previousQuantity,
    newQuantity,
    notes,
    createdAt: new Date().toISOString()
  };

  // Update the product's stock quantity.
  updateProduct({
    ...product,
    quantity: newQuantity
  });

  // Record the completed movement.
  addMovement(movement);

  movementForm.reset();

  movementFeedback.textContent =
    "Inventory movement recorded successfully.";
}

// Initialize inventory management.
export function initInventory() {
  movementForm.addEventListener("submit", saveMovement);

  renderProductOptions();
  renderMovements();

  subscribeToMovements(renderMovements);

  // Refresh product options if products are added or deleted.
  import("./productStore.js").then(({ subscribeToProducts }) => {
    subscribeToProducts(renderProductOptions);
  });
}
