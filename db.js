
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Locate the data directory.
const dataDirectory = path.join(__dirname, 'data');

// Create the directory if it does not exist.
fs.mkdirSync(dataDirectory, { recursive: true });

// Connect to the persistent SQLite database.
const db = new Database(
    path.join(dataDirectory, 'marketing.db')
);

// Enable foreign key enforcement.
db.pragma('foreign_keys = ON');

// Read and execute the database schema.
const schema = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
);

db.exec(schema);

console.log('Database initialized successfully.');

module.exports = db;
