import { initNavigation } from "./modules/navigation.js";
import { initDashboard } from "./modules/dashboard.js";

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initDashboard();
});
