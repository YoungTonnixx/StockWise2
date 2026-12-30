
/*
 * StockWise - Dashboard Metrics
 * Feature: Dashboard Metrics and Category Integration
 * Description: Calculates and displays inventory statistics,
 * including product count, stock quantity, low-stock items,
 * inventory value, and stock distribution by category.
 */

import {
  getProducts,
  subscribeToProducts
} from "./productStore.js";

import {
  getCategoryById,
  subscribeToCategories
} from "./categoryStore.js";

// Format monetary values in Kenyan shillings.
const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  minimumFractionDigits: 2
});

// Calculate the main inventory statistics.
function calculateMetrics(products) {
  const totalProducts = products.length;

  const totalUnits = products.reduce((total, product) => {
    return total + product.quantity;
  }, 0);

  const lowStockCount = products.filter((product) => {
    return product.quantity <= product.reorderLevel;
  }).length;

  const inventoryValue = products.reduce((total, product) => {
    return total + product.price * product.quantity;
  }, 0);

  return {
    totalProducts,
    totalUnits,
    lowStockCount,
    inventoryValue
  };
}

// Display the calculated statistics on the dashboard.
function renderMetrics(metrics) {
  document.querySelector("#total-products").textContent =
    metrics.totalProducts;

  document.querySelector("#total-units").textContent =
    metrics.totalUnits;

  document.querySelector("#low-stock-count").textContent =
    metrics.lowStockCount;

  document.querySelector("#inventory-value").textContent =
    currencyFormatter.format(metrics.inventoryValue);
}

// Group products by category ID and calculate stock quantities.
function calculateStockDistribution(products) {
  return products.reduce((distribution, product) => {
    const category = getCategoryById(product.categoryId);

    const categoryName = category
      ? category.name
      : "Unknown category";

    distribution[categoryName] =
      (distribution[categoryName] || 0) + product.quantity;

    return distribution;
  }, {});
}

// Escape category names before inserting them into HTML.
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

// Display the stock distribution as horizontal bars.
function renderStockDistribution(distribution) {
  const container = document.querySelector("#stock-distribution");

  if (!container) return;

  const categories = Object.entries(distribution);

  if (categories.length === 0) {
    container.className = "empty-state";
    container.innerHTML = `
      <span class="empty-icon">▥</span>
      <strong>No stock data yet</strong>
      <p>Add products to see your stock distribution.</p>
    `;

    return;
  }

  const totalUnits = categories.reduce((total, category) => {
    return total + category[1];
  }, 0);

  container.className = "stock-distribution";

  container.innerHTML = categories.map(([category, quantity]) => {
    const percentage = totalUnits > 0
      ? (quantity / totalUnits) * 100
      : 0;

    return `
      <div class="distribution-item">
        <div class="distribution-label">
          <span>${escapeHTML(category)}</span>
          <strong>${quantity} units</strong>
        </div>

        <div class="distribution-track">
          <div
            class="distribution-bar"
            style="width: ${percentage}%"
            role="progressbar"
            aria-valuenow="${Math.round(percentage)}"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="${escapeHTML(category)}: ${quantity} units"
          ></div>
        </div>
      </div>
    `;
  }).join("");
}

// Refresh all dashboard figures using the latest product data.
function refreshDashboard() {
  const products = getProducts();

  const metrics = calculateMetrics(products);
  renderMetrics(metrics);

  const distribution = calculateStockDistribution(products);
  renderStockDistribution(distribution);
}

// Initialize dashboard functionality.
export function initDashboard() {
  refreshDashboard();

  subscribeToProducts(refreshDashboard);
  subscribeToCategories(refreshDashboard);
}
