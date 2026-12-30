
/*
 * StockWise - Shared Category Store
 * Feature: Category Management
 * Description: Maintains the central category collection
 * and notifies application modules whenever categories change.
 */

// Central category collection.
import { getProducts } from "./productStore.js";
let categories = [
  {
    id: "category-001",
    name: "Electronics",
    description: "Electronic devices and accessories",
    createdAt: new Date().toISOString()
  },
  {
    id: "category-002",
    name: "Furniture",
    description: "Office furniture and equipment",
    createdAt: new Date().toISOString()
  },
  {
    id: "category-003",
    name: "Stationery",
    description: "Office stationery and supplies",
    createdAt: new Date().toISOString()
  }
];

// Store functions that need to run when categories change.
const listeners = new Set();

// Return the current category collection.
export function getCategories() {
  return categories;
}

// Find a category using its unique identifier.
export function getCategoryById(id) {
  return categories.find((category) => category.id === id);
}

// Register a function to run whenever categories change.
export function subscribeToCategories(callback) {
  listeners.add(callback);

  return () => listeners.delete(callback);
}

// Notify subscribed modules about category changes.
function notifyCategoryChanges() {
  listeners.forEach((callback) => callback(categories));
}

// Add a new category.
export function addCategory(category) {
  categories.push(category);
  notifyCategoryChanges();
}

// Update an existing category.
export function updateCategory(updatedCategory) {
  categories = categories.map((category) => {
    return category.id === updatedCategory.id
      ? updatedCategory
      : category;
  });

  notifyCategoryChanges();
}

// Delete a category only when no products reference it.
export function deleteCategory(id) {
  const categoryHasProducts = getProducts().some((product) => {
    return product.categoryId === id;
  });

  if (categoryHasProducts) {
    return false;
  }

  categories = categories.filter((category) => {
    return category.id !== id;
  });

  notifyCategoryChanges();

  return true;
}