/*
 * StockWise - Shared Product Store
 * Feature: Product CRUD and Dashboard Integration
 * Description: Maintains the central product collection and
 * notifies application modules whenever product data changes.
 */

// Central product collection used throughout the application.

let products = [
  {
    id: "1",
    name: "Wireless Mouse",
    sku: "ELEC-001",
    categoryId: "category-001",
    price: 1500,
    quantity: 25,
    reorderLevel: 5
  },
  {
    id: "2",
    name: "Office Chair",
    sku: "FURN-001",
    categoryId: "category-002",
    price: 8500,
    quantity: 8,
    reorderLevel: 5
  },
  {
    id: "3",
    name: "USB Keyboard",
    sku: "ELEC-002",
    categoryId: "category-001",
    price: 2200,
    quantity: 4,
    reorderLevel: 5
  },
  {
    id: "4",
    name: "Printer Paper",
    sku: "STAT-001",
    categoryId: "category-003",
    price: 650,
    quantity: 40,
    reorderLevel: 10
  },
  {
    id: "5",
    name: "Office Desk",
    sku: "FURN-002",
    categoryId: "category-002",
    price: 12000,
    quantity: 3,
    reorderLevel: 5
  },
  {
    id: "6",
    name: "Notebook",
    sku: "STAT-002",
    categoryId: "category-003",
    price: 120,
    quantity: 2,
    reorderLevel: 10
  }
];


// Store functions that need to run when product data changes.
const listeners = new Set();

// Return the current product collection.
export function getProducts() {
  return products;
}

// Register a function to run whenever products change.
export function subscribeToProducts(callback) {
  listeners.add(callback);

  return () => listeners.delete(callback);
}

// Notify subscribed modules about product changes.
function notifyProductChanges() {
  listeners.forEach((callback) => callback(products));
}

// Add a new product.
export function addProduct(product) {
  products.push(product);
  notifyProductChanges();
}

// Update an existing product.
export function updateProduct(updatedProduct) {
  products = products.map((product) => {
    return product.id === updatedProduct.id
      ? updatedProduct
      : product;
  });

  notifyProductChanges();
}

// Delete a product.
export function deleteProduct(id) {
  products = products.filter((product) => product.id !== id);
  notifyProductChanges();
}