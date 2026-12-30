
/*
 * StockWise - Category Management
 * Feature: Category Management
 * Description: Handles category creation, display and editing.
 */

import {
  getCategories,
  getCategoryById,
  addCategory,
  updateCategory,
  deleteCategory,
  subscribeToCategories
} from "./categoryStore.js";

import {
  getProducts,
  subscribeToProducts
} from "./productStore.js";

// Track the category currently being edited.
let editingCategoryId = null;

// Category interface elements.
const categoryList = document.querySelector("#category-list");
const categoryForm = document.querySelector("#category-form");
const categoryFormTitle = document.querySelector("#category-form-title");
const categoryFormFeedback = document.querySelector("#category-form-feedback");

// Category form fields.
const categoryFields = {
  id: document.querySelector("#category-id"),
  name: document.querySelector("#category-name"),
  description: document.querySelector("#category-description")
};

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

// Count products assigned to a category using its unique ID.
function getCategoryProductCount(categoryId) {
  return getProducts().filter((product) => {
    return product.categoryId === categoryId;
  }).length;
}

// Display all categories.
function renderCategories() {
  const categories = getCategories();

  if (categories.length === 0) {
    categoryList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">▦</span>
        <strong>No categories available</strong>
        <p>Create your first inventory category.</p>
      </div>
    `;

    return;
  }

  categoryList.innerHTML = categories.map((category) => {
    const productCount = getCategoryProductCount(category.id);

    return `
      <article class="stat-card category-card">
        <span class="stat-icon icon-blue">▦</span>

        <h3>${escapeHTML(category.name)}</h3>

        <p>${escapeHTML(category.description)}</p>

        <strong>${productCount}</strong>
        <small>Products assigned</small>

        <div class="row-actions">
  <button
    type="button"
    class="small-button"
    data-action="edit"
    data-id="${category.id}"
  >
    Edit
  </button>

  <button
    type="button"
    class="small-button"
    data-action="delete"
    data-id="${category.id}"
  >
    Delete
  </button>
</div>
      </article>
    `;
  }).join("");
}

// Open the category form.
function openCategoryForm(category = null) {
  categoryForm.hidden = false;
  categoryForm.reset();
  categoryFormFeedback.textContent = "";

  if (category) {
    editingCategoryId = category.id;
    categoryFormTitle.textContent = "Edit category";

    categoryFields.id.value = category.id;
    categoryFields.name.value = category.name;
    categoryFields.description.value = category.description;
  } else {
    editingCategoryId = null;
    categoryFormTitle.textContent = "Add a category";
  }

  categoryForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  categoryFields.name.focus();
}

// Close and reset the category form.
function closeCategoryForm() {
  categoryForm.reset();
  categoryForm.hidden = true;
  editingCategoryId = null;
  categoryFormFeedback.textContent = "";
  categoryFormTitle.textContent = "Add a category";
}

// Check whether a category name already exists.
function categoryNameExists(name) {
  return getCategories().some((category) => {
    return category.name.toLowerCase() === name.toLowerCase()
      && category.id !== editingCategoryId;
  });
}

// Save a new category or update an existing one.
function saveCategory(event) {
  event.preventDefault();

  const category = {
    id: editingCategoryId || crypto.randomUUID(),
    name: categoryFields.name.value.trim(),
    description: categoryFields.description.value.trim(),
    createdAt: editingCategoryId
      ? getCategories().find((item) => item.id === editingCategoryId).createdAt
      : new Date().toISOString()
  };

  if (!category.name || !category.description) {
    categoryFormFeedback.textContent =
      "Please complete all category fields.";
    return;
  }

  if (categoryNameExists(category.name)) {
    categoryFormFeedback.textContent =
      "A category with this name already exists.";
    return;
  }

  if (editingCategoryId) {
    updateCategory(category);
  } else {
    addCategory(category);
  }

  renderCategories();
  closeCategoryForm();
}

// Edit an existing category.
// Edit an existing category.
function editCategory(id) {
  const category = getCategoryById(id);

  if (category) {
    openCategoryForm(category);
  }
}
// Delete a category after checking whether products use it.
function removeCategory(id) {
  const category = getCategories().find((item) => item.id === id);

  if (!category) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete "${category.name}"?`
  );

  if (!confirmed) return;

  const deleted = deleteCategory(id);

  if (!deleted) {
    window.alert(
      "This category cannot be deleted because products are assigned to it. Reassign or remove those products first."
    );

    return;
  }

  renderCategories();
}

// Handle category action buttons.
// Handle category edit and delete button clicks.
function handleCategoryActions(event) {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "edit") {
    editCategory(id);
  }

  if (action === "delete") {
    removeCategory(id);
  }
}

// Initialize category management.
export function initCategories() {
  document.querySelector("#add-category-button")
    .addEventListener("click", () => openCategoryForm());

  document.querySelector("#close-category-form")
    .addEventListener("click", closeCategoryForm);

  document.querySelector("#cancel-category-form")
    .addEventListener("click", closeCategoryForm);

  categoryForm.addEventListener("submit", saveCategory);

  categoryList.addEventListener("click", handleCategoryActions);

  subscribeToCategories(renderCategories);
  subscribeToProducts(renderCategories);

  renderCategories();
}
