# StockWise — Inventory Management System

A progressive learning project using HTML5, CSS3, vanilla JavaScript (ES Modules), browser storage in a later stage, and eventually a Node.js/Express REST API.

## Starter version

The starter includes a responsive dashboard shell, product form structure, navigation, separated CSS files, JavaScript modules, and placeholders for categories, inventory movements and reports.

The product form, product CRUD, metrics, filtering, categories, movements and reports are intentionally not fully implemented. They will be built on feature branches.

## Run locally

Use VS Code Live Server to serve `index.html`. ES Modules should be run through a local server rather than opened directly with `file://`.

## Feature branch roadmap

1. `feature/dashboard-metrics` — dashboard metrics and stock distribution.
2. `feature/product-crud` — create, read, update and delete products.
3. `feature/search-and-filters` — product search and filters.
4. `feature/categories` — category management.
5. `feature/inventory-movements` — stock-in, stock-out and adjustments.
6. `feature/reports` — inventory reports and summaries.
7. `feature/local-storage` — persist data in the browser.
8. `feature/api-client` — prepare frontend services for REST API integration.
9. Later: Node.js and Express API development. Database work is intentionally postponed.

## Git learning workflow

Create a feature branch from `main`, implement one feature, test it, commit it, push it to GitHub, then merge it through a pull request. Start dependent branches from the latest `main` after previous features have been merged.
