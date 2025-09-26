# Student DBMS Project

A Node.js + Express web application for managing student attendance and results using SQLite.

## Features
- Faculty login, dashboard, add students, mark attendance, add results
- Student login, dashboard, view attendance and results
- EJS templating, session management, PDF report placeholder

## Prerequisites
- Node.js (v16+ recommended)
- npm (Node package manager)

## Setup Instructions

1. **Install dependencies:**
   ```sh
   npm install
   ```

2. **Initialize the database:**
   This will create tables and insert sample data.
   ```sh
   node init-db.js
   ```

3. **Start the server:**
   ```sh
   npm start
   ```
   The app will run at http://localhost:3000

4. **Login Credentials:**
   - Faculty: `admin` / `password123`
   - Student: `Rishi` / `password123`

## Project Structure
- `server.js` - Main Express app
- `db/` - SQLite DB, schema, and seed scripts
- `routes/` - Express route handlers
- `views/` - EJS templates
- `public/` - Static assets (CSS, JS, images)

## Notes
- To reset the database, re-run `node init-db.js`.
- For production, change the session secret and use secure cookies.
- PDF report generation is a placeholder; see `views/utils/reportGenerator.js`.

---

For any issues, please check the console for errors or review the code in the `routes/` folder.
