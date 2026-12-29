
/*
 * StockWise - Dashboard Metrics
 * Feature: Dashboard Metrics
 * Description: Calculates and displays inventory statistics,
 * including product count, stock quantity, low-stock items,
 * inventory value, and stock distribution by category.
 */

// Temporary sample inventory data.
// We will connect this to the actual product catalogue later.
const sampleProducts = [
  {
    id: 1,
    name: "Wireless Mouse",
    category: "Electronics",
    price: 1500,
    quantity: 25,
    reorderLevel: 5
  },
  {
    id: 2,
    name: "Office Chair",
    category: "Furniture",
    price: 8500,
    quantity: 8,
    reorderLevel: 5
  },
  {
    id: 3,
    name: "USB Keyboard",
    category: "Electronics",
    price: 2200,
    quantity: 4,
    reorderLevel: 5
  },
  {
    id: 4,
    name: "Printer Paper",
    category: "Stationery",
    price: 650,
    quantity: 40,
    reorderLevel: 10
  },
  {
    id: 5,
    name: "Office Desk",
    category: "Furniture",
    price: 12000,
    quantity: 3,
    reorderLevel: 5
  },
  {
    id: 6,
    name: "Notebook",
    category: "Stationery",
    price: 120,
    quantity: 2,
    reorderLevel: 10
  }
];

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

// Group products by category and calculate their stock quantities.
function calculateStockDistribution(products) {
  return products.reduce((distribution, product) => {
    const category = product.category;

    distribution[category] =
      (distribution[category] || 0) + product.quantity;

    return distribution;
  }, {});
}

// Display the stock distribution as horizontal bars.
function renderStockDistribution(distribution) {
  const container = document.querySelector("#stock-distribution");

  if (!container) return;

  const categories = Object.entries(distribution);

  if (categories.length === 0) {
    container.textContent = "No stock data available.";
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
          <span>${category}</span>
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
            aria-label="${category}: ${quantity} units"
          ></div>
        </div>
      </div>
    `;
  }).join("");
}

// Initialize dashboard functionality.
export function initDashboard() {
  const form = document.querySelector("#product-form");

  // Open the product form when an add-product button is clicked.
  const openForm = () => {
    if (!form) return;

    form.hidden = false;
    form.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    document.querySelector("#product-name")?.focus();
  };

  document.querySelector("#quick-add-button")
    ?.addEventListener("click", openForm);

  document.querySelector("#add-product-button")
    ?.addEventListener("click", openForm);

  // Calculate and display dashboard statistics.
  const metrics = calculateMetrics(sampleProducts);
  renderMetrics(metrics);

  // Calculate and display stock distribution.
  const distribution = calculateStockDistribution(sampleProducts);
  renderStockDistribution(distribution);
}
