// db/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Define the path to the database file
const dbPath = path.resolve(__dirname, 'student_reports.db');

// Connect to the database. The file will be created if it doesn't exist.
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
  } else {
    console.log("Connected to the SQLite database.");
    // This command is important for data integrity
    db.run("PRAGMA foreign_keys = ON;");
  }
});

module.exports = db;
