export function initDashboard() {
  const form = document.querySelector("#product-form");
  const openForm = () => {
    if (!form) return;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    document.querySelector("#product-name")?.focus();
  };

  document.querySelector("#quick-add-button")?.addEventListener("click", openForm);
  document.querySelector("#add-product-button")?.addEventListener("click", openForm);
}
