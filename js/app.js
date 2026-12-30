
import { initNavigation } from "./modules/navigation.js";
import { initDashboard } from "./modules/dashboard.js";
import { initProducts } from "./modules/products.js";
import { initCategories } from "./modules/categories.js";
import { initInventory } from "./modules/inventory.js";
import { initReports } from "./modules/reports.js";

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initProducts();
  initDashboard();
  initCategories();
  initInventory();
  initReports();
});
