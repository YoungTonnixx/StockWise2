
/*
 * StockWise - Reports Management
 * Feature: Inventory Reports
 * Description: Generates inventory summaries, stock valuation,
 * low-stock reports, out-of-stock reports, category reports
 * and inventory movement reports with CSV export.
 */

import {
  getProducts,
  subscribeToProducts
} from "./productStore.js";

import {
  getCategories,
  getCategoryById,
  subscribeToCategories
} from "./categoryStore.js";

import {
  getMovements,
  subscribeToMovements
} from "./inventoryStore.js";

// Report interface elements.
const reportType = document.querySelector("#report-type");
const reportCategory = document.querySelector("#report-category");
const reportStartDate = document.querySelector("#report-start-date");
const reportEndDate = document.querySelector("#report-end-date");
const reportContent = document.querySelector("#reports-content");
const exportButton = document.querySelector("#export-report-button");

// Current report data used for CSV export.
let currentReport = {
  headers: [],
  rows: []
};

// Format monetary values in Kenyan shillings.
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2
  }).format(amount);
}

// Format dates for display.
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

// Resolve a product's category name.
function getProductCategory(product) {
  const category = getCategoryById(product.categoryId);

  return category ? category.name : "Unknown category";
}

// Calculate general inventory statistics.
function calculateInventorySummary(products) {
  return {
    totalProducts: products.length,

    totalUnits: products.reduce((total, product) => {
      return total + product.quantity;
    }, 0),

    inventoryValue: products.reduce((total, product) => {
      return total + product.price * product.quantity;
    }, 0),

    lowStock: products.filter((product) => {
      return product.quantity > 0 &&
        product.quantity <= product.reorderLevel;
    }).length,

    outOfStock: products.filter((product) => {
      return product.quantity === 0;
    }).length
  };
}

// Render inventory summary cards.
function renderSummaryCards(summary) {
  return `
    <div class="stats-grid report-stats">

      <article class="stat-card">
        <span class="stat-icon icon-blue">▦</span>
        <p>Total products</p>
        <strong>${summary.totalProducts}</strong>
        <small>Products in catalogue</small>
      </article>

      <article class="stat-card">
        <span class="stat-icon icon-green">▤</span>
        <p>Total units</p>
        <strong>${summary.totalUnits}</strong>
        <small>Current stock quantity</small>
      </article>

      <article class="stat-card">
        <span class="stat-icon icon-amber">!</span>
        <p>Low-stock items</p>
        <strong>${summary.lowStock}</strong>
        <small>Replenishment required</small>
      </article>

      <article class="stat-card">
        <span class="stat-icon icon-purple">K</span>
        <p>Inventory value</p>
        <strong>${formatCurrency(summary.inventoryValue)}</strong>
        <small>Current stock valuation</small>
      </article>

    </div>
  `;
}

// Generate inventory summary report.
function generateSummaryReport(products) {
  const summary = calculateInventorySummary(products);

  const rows = [
    ["Total products", summary.totalProducts],
    ["Total units", summary.totalUnits],
    ["Low-stock products", summary.lowStock],
    ["Out-of-stock products", summary.outOfStock],
    ["Inventory value", summary.inventoryValue]
  ];

  return {
    title: "Inventory Summary",
    headers: ["Metric", "Value"],
    rows,
    summary
  };
}

// Generate stock valuation report.
function generateValuationReport(products) {
  const rows = products.map((product) => [
    product.name,
    product.sku,
    getProductCategory(product),
    product.quantity,
    product.price,
    product.price * product.quantity
  ]);

  return {
    title: "Stock Valuation",
    headers: [
      "Product",
      "SKU",
      "Category",
      "Quantity",
      "Unit Price (KES)",
      "Total Value (KES)"
    ],
    rows
  };
}

// Generate low-stock report.
function generateLowStockReport(products) {
  const lowStockProducts = products.filter((product) => {
    return product.quantity > 0 &&
      product.quantity <= product.reorderLevel;
  });

  const rows = lowStockProducts.map((product) => [
    product.name,
    product.sku,
    getProductCategory(product),
    product.quantity,
    product.reorderLevel,
    product.reorderLevel - product.quantity
  ]);

  return {
    title: "Low-Stock Report",
    headers: [
      "Product",
      "SKU",
      "Category",
      "Current Stock",
      "Reorder Level",
      "Shortfall to Reorder Level"
    ],
    rows
  };
}

// Generate out-of-stock report.
function generateOutOfStockReport(products) {
  const outOfStockProducts = products.filter((product) => {
    return product.quantity === 0;
  });

  const rows = outOfStockProducts.map((product) => [
    product.name,
    product.sku,
    getProductCategory(product),
    product.reorderLevel
  ]);

  return {
    title: "Out-of-Stock Report",
    headers: [
      "Product",
      "SKU",
      "Category",
      "Reorder Level"
    ],
    rows
  };
}

// Generate category report.
function generateCategoryReport(products) {
  const rows = getCategories().map((category) => {
    const categoryProducts = products.filter((product) => {
      return product.categoryId === category.id;
    });

    const totalUnits = categoryProducts.reduce((total, product) => {
      return total + product.quantity;
    }, 0);

    const totalValue = categoryProducts.reduce((total, product) => {
      return total + product.price * product.quantity;
    }, 0);

    return [
      category.name,
      categoryProducts.length,
      totalUnits,
      totalValue
    ];
  });

  return {
    title: "Category Report",
    headers: [
      "Category",
      "Number of Products",
      "Total Units",
      "Inventory Value (KES)"
    ],
    rows
  };
}

// Apply the selected date range to inventory movements.
function filterMovements(movements) {
  const startDate = reportStartDate.value;
  const endDate = reportEndDate.value;

  return movements.filter((movement) => {
    const movementDate = new Date(movement.createdAt);

    if (startDate) {
      const start = new Date(`${startDate}T00:00:00`);
      if (movementDate < start) return false;
    }

    if (endDate) {
      const end = new Date(`${endDate}T23:59:59.999`);
      if (movementDate > end) return false;
    }

    return true;
  });
}

// Generate inventory movement report.
function generateMovementReport() {
  const movements = filterMovements(getMovements());

  const rows = movements.map((movement) => [
    formatDate(movement.createdAt),
    movement.productName,
    movement.sku,
    movement.typeLabel,
    movement.quantity,
    movement.previousQuantity,
    movement.newQuantity,
    movement.notes || ""
  ]);

  return {
    title: "Inventory Movement Report",
    headers: [
      "Date",
      "Product",
      "SKU",
      "Movement Type",
      "Movement Quantity",
      "Previous Stock",
      "New Stock",
      "Notes"
    ],
    rows
  };
}

// Filter products by selected category.
function getFilteredProducts() {
  const selectedCategory = reportCategory.value;

  return getProducts().filter((product) => {
    return selectedCategory === "all" ||
      product.categoryId === selectedCategory;
  });
}

// Populate the category dropdown.
function renderCategoryOptions() {
  const selectedCategory = reportCategory.value;

  reportCategory.innerHTML = `
    <option value="all">All categories</option>

    ${getCategories().map((category) => `
      <option value="${escapeHTML(category.id)}">
        ${escapeHTML(category.name)}
      </option>
    `).join("")}
  `;

  const exists = getCategories().some((category) => {
    return category.id === selectedCategory;
  });

  reportCategory.value = exists ? selectedCategory : "all";
}

// Display a report table.
function renderReportTable(report) {
  if (report.rows.length === 0) {
    return `
      <div class="empty-state">
        <span class="empty-icon">▧</span>
        <strong>No records found</strong>
        <p>There is no data available for this report.</p>
      </div>
    `;
  }

  return `
    <div class="table-wrap report-table-wrap">
      <table>
        <thead>
          <tr>
            ${report.headers.map((header) => `
              <th>${escapeHTML(header)}</th>
            `).join("")}
          </tr>
        </thead>

        <tbody>
          ${report.rows.map((row) => `
            <tr>
              ${row.map((value) => `
                <td>${escapeHTML(value)}</td>
              `).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

// Generate the selected report.
function generateReport() {
  const selectedType = reportType.value;
  const products = getFilteredProducts();

  let report;

  switch (selectedType) {
    case "summary":
      report = generateSummaryReport(products);
      break;

    case "valuation":
      report = generateValuationReport(products);
      break;

    case "low-stock":
      report = generateLowStockReport(products);
      break;

    case "out-of-stock":
      report = generateOutOfStockReport(products);
      break;

    case "movements":
      report = generateMovementReport();
      break;

    case "categories":
      report = generateCategoryReport(products);
      break;

    default:
      report = generateSummaryReport(products);
  }

  currentReport = {
    headers: report.headers,
    rows: report.rows
  };

  reportContent.innerHTML = `
    ${report.summary ? renderSummaryCards(report.summary) : ""}

    <div class="report-heading">
      <div>
        <p class="eyebrow">GENERATED REPORT</p>
        <h3>${escapeHTML(report.title)}</h3>
        <p class="muted">${report.rows.length} records found</p>
      </div>
    </div>

    ${renderReportTable(report)}
  `;

  exportButton.disabled = report.rows.length === 0;
}

// Escape CSV values.
function escapeCSV(value) {
  const text = String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
}

// Export the current report to CSV.
function exportReport() {
  if (currentReport.rows.length === 0) return;

  const csvRows = [
    currentReport.headers,
    ...currentReport.rows
  ];

  const csvContent = csvRows.map((row) => {
    return row.map(escapeCSV).join(",");
  }).join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `stockwise-report-${reportType.value}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// Initialize reports functionality.
export function initReports() {
  reportType.addEventListener("change", generateReport);
  reportCategory.addEventListener("change", generateReport);

  reportStartDate.addEventListener("change", generateReport);
  reportEndDate.addEventListener("change", generateReport);

  exportButton.addEventListener("click", exportReport);

  subscribeToProducts(generateReport);
  subscribeToCategories(() => {
    renderCategoryOptions();
    generateReport();
  });

  subscribeToMovements(generateReport);

  renderCategoryOptions();
  generateReport();
}
