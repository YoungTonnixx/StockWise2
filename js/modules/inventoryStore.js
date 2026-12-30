
/*
 * StockWise - Inventory Movement Store
 * Feature: Inventory Movements
 * Description: Maintains inventory movement records and
 * notifies subscribed modules whenever movement history changes.
 */

// Central inventory movement collection.
let movements = [];

// Functions subscribed to movement changes.
const listeners = new Set();

// Return all inventory movements.
export function getMovements() {
  return movements;
}

// Register a function to run when movements change.
export function subscribeToMovements(callback) {
  listeners.add(callback);

  return () => listeners.delete(callback);
}

// Notify subscribers about movement changes.
function notifyMovementChanges() {
  listeners.forEach((callback) => callback(movements));
}

// Record a new inventory movement.
export function addMovement(movement) {
  movements = [movement, ...movements];

  notifyMovementChanges();
}
