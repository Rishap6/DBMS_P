// init-db.js
const fs = require('fs');
const db = require('./db/db'); // Our database connection

console.log('Initializing database...');

// Read the SQL files
const schemaSQL = fs.readFileSync('./db/schema.sql', 'utf8');
const seedSQL = fs.readFileSync('./db/seed.sql', 'utf8');

// Execute the SQL statements
db.serialize(() => {
    db.exec(schemaSQL, (err) => {
        if (err) {
            console.error('Error executing schema:', err.message);
        } else {
            console.log('Tables created successfully.');
        }
    });

    db.exec(seedSQL, (err) => {
        if (err) {
            console.error('Error executing seed:', err.message);
        } else {
            console.log('Sample data inserted successfully.');
        }

        // Close the database connection
        db.close((err) => {
            if (err) {
                console.error('Error closing the database connection:', err.message);
            } else {
                console.log('Database connection closed. Initialization complete.');
            }
        });
    });
});