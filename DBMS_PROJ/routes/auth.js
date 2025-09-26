// routes/auth.js (Updated Version)
const express = require('express');
const router = express.Router();
const db = require('../db/db');

// Display the login page
router.get('/login', (req, res) => {
    // If a user is already logged in, redirect them away from the login page
    if (req.session.user) {
        if (req.session.user.role === 'faculty') {
            return res.redirect('/faculty/dashboard');
        } else if (req.session.user.role === 'student') {
            return res.redirect('/student/dashboard');
        }
    }
    res.render('login', { message: '' });
});

// Handle the login form submission
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.render('login', { message: 'Please enter both username and password' });
    }

    const sql = "SELECT * FROM Users WHERE username = ? AND password = ?";
    db.get(sql, [username, password], (err, user) => {
        if (err) {
            console.error(err);
            return res.render('login', { message: 'An error occurred.' });
        }

        if (user) {
            // User found, create a session
            req.session.user = {
                id: user.user_id,
                username: user.username,
                role: user.role
            };

            // Redirect based on role
            if (user.role === 'faculty') {
                res.redirect('/faculty/dashboard');
            } else {
                // --- THIS IS THE UPDATED PART ---
                // Redirect students to their new dashboard
                res.redirect('/student/dashboard');
            }
        } else {
            // User not found or wrong password
            res.render('login', { message: 'Invalid username or password' });
        }
    });
});

// Handle logout
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.redirect('/');
        }
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});

// Root redirect
router.get('/', (req, res) => {
    res.redirect('/login');
});

module.exports = router;