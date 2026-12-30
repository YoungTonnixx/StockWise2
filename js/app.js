
import { initNavigation } from "./modules/navigation.js";
import { initDashboard } from "./modules/dashboard.js";
import { initProducts } from "./modules/products.js";
import { initCategories } from "./modules/categories.js";
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initProducts();
  initDashboard();
  initCategories();
});