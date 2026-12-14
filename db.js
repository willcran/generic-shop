// =====================================================================
// db.js – the DATABASE file of our online shop
// ---------------------------------------------------------------------
//   1. Opens (or creates) the database file shop.db
//   2. Creates the products table, only if it does not exist yet
//   3. Adds 4 starter products, only if the table is EMPTY   (NEW in Week 6)
//   4. Shares db with other files using module.exports      (NEW in Week 6)
// Other files load it with:  require('./db')  or, from routes/:  require('../db')
// =====================================================================

// Load the better-sqlite3 library (installed with: npm install better-sqlite3).
const Database = require('better-sqlite3');

// Load Node's built-in "path" module (builds file paths that work on every computer).
const path = require('path');
const fs = require('fs');

// Open shop.db in the same folder as this file (__dirname).
// If shop.db does not exist yet, SQLite creates it.
const db = new Database(path.join(__dirname, 'shop.db'));

// Checks that foreign keys are linked to an existing records
db.pragma('foreign_keys = ON');

// Run every CREATE TABLE in schema.sql
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'))
// - fs is Node's file system module.
// - fs.readFileSync() reads scheme.sql

// ---------------------------------------------------------------------
// NEW: starter data
// ---------------------------------------------------------------------

// Count the rows. .get() gives back ONE row: { total: 0 }
// const { total } = ... takes the "total" value out of it (destructuring).
const { total } = db
  .prepare('SELECT COUNT(*) AS total FROM products')
  .get();

// Add starter products ONLY when the table is empty.
// Without this check, every restart would add the same products again.
// (Already have 1 test product? Then total is 1 and nothing is added:
//  delete shop.db once, and it is made again with the 4 starter products.)
if (total === 0) {
  // One INSERT we reuse 4 times. Each ? is filled by .run(), IN ORDER:
  // 1st ? = name, 2nd ? = price, 3rd ? = category, 4th ? = stock.
  const insert = db.prepare(
    'INSERT INTO products (name, price, category, stock) ' +
    'VALUES (?, ?, ?, ?)'
  );
  //          name             price  category       stock
  insert.run('Webcam HD',      24.99, 'video',       10);
  insert.run('USB Cable',      4.99,  'accessories', 50);
  insert.run('Wireless Mouse', 14.5,  'accessories', 0);
  insert.run('Monitor 24"',    129,   'screens',     5);
}

// Gets the total rows of a table
const count = (table) => db.prepare(`SELECT COUNT(*) AS banana FROM ${table}`).get().banana;

// "Starter" (placeholder) customers, and order items - only when the table is empty
// The order DOES matter (customers -> orders -> order_items) - as each table depends on eachother
if (count('customers') === 0) {
  const addCustomer = db.prepare('INSERT INTO customers (name, email) VALUES (?, ?)');

  addCustomer.run(`John Doe`, `johndoe@domain.com`); // id 1
  addCustomer.run(`Jane Doe`, `janedoe@domain.com`); // id 2
  addCustomer.run(`James Doe`, `jamedoe@domain.com`); // id 3

  const addOrder = db.prepare(`INSERT INTO orders (customer_id) VALUES (?)`);
  addOrder.run(`1`);
  addOrder.run(`2`);

  const addItem = db.prepare(
    `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`
  );

  addItem.run(1, 2, 2, 4.99); // Order ID: 1, Product ID: 2, Quantity: 2, Price: 4.99
  addItem.run(1, 1, 1, 24.99); // Order ID: 1, Product ID: 1, Quantity: 1, Price: 24.99
  addItem.run(2, 4, 1, 129); // Order iD: 2, Product ID: 4, Quantity: 1, Price: 129
}

// ---------------------------------------------------------------------
// NEW: share db with other files (the routes)
// ---------------------------------------------------------------------
module.exports = db;

// TEST (in the project folder):
//   node -e "console.log(require('./db').prepare('SELECT * FROM products').all())"
