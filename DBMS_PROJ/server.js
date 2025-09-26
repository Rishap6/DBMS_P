// server.js (Final Corrected Version)
const express = require('express');
const path = require('path');
const session = require('express-session');
const ejsLayouts = require('express-ejs-layouts');

// Import all route files
const authRoutes = require('./routes/auth');
const facultyRoutes = require('./routes/faculty');
const studentRoutes = require('./routes/student');

// Import the database connection
require('./db/db');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware Setup ---

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Set up the EJS view engine and layouts
app.set('view engine', 'ejs');
app.use(ejsLayouts);
app.set('views', path.join(__dirname, 'views'));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Set up the session
app.use(session({
    secret: 'a_very_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));

// Make user session available to all templates
app.use((req, res, next) => {
    res.locals.user = req.session.user;
    next();
});

// --- Routes ---
app.use('/student', studentRoutes);
app.use('/faculty', facultyRoutes);
app.use('/', authRoutes);

// --- THIS IS THE MISSING PART ---
// Start the Server and listen for requests
app.listen(PORT, () => {
    console.log(`Server is running successfully on http://localhost:${PORT}`);
});