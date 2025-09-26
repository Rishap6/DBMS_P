// routes/faculty.js (FINAL CORRECTED VERSION)
const express = require('express');
const router = express.Router();
const db = require('../db/db');

// Utility function to promisify db.run for async/await usage
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

// Middleware
router.use((req, res, next) => {
    if (req.session.user && req.session.user.role === 'faculty') {
        next();
    } else {
        res.redirect('/login');
    }
});

// ROUTE 1: Display the main dashboard
router.get('/dashboard', (req, res) => {
    const sql = "SELECT * FROM Students ORDER BY name";
    db.all(sql, [], (err, students) => {
        if (err) { return res.status(500).send("Error fetching students from database."); }
        res.render('faculty/dashboard', { students });
    });
});

// ROUTE 2 & 3: Add Student (Assumed Correct)
router.get('/add-student', (req, res) => {
    res.render('faculty/add-student');
});
router.post('/add-student', (req, res) => {
    const { name, roll_no, class: studentClass, department, username, password } = req.body;
    const userSql = "INSERT INTO Users (username, password, role) VALUES (?, ?, 'student')";
    db.run(userSql, [username, password], function(err) {
        if (err) { console.error(err.message); return res.status(500).send("Failed to create user account."); }
        const newUserId = this.lastID;
        const studentSql = "INSERT INTO Students (name, roll_no, class, department, user_id) VALUES (?, ?, ?, ?, ?)";
        db.run(studentSql, [name, roll_no, studentClass, department, newUserId], (err) => {
            if (err) { console.error(err.message); return res.status(500).send("Failed to create student record."); }
            res.redirect('/faculty/dashboard');
        });
    });
});

// ROUTE 4 & 6: Display Attendance/Result Forms (Assumed Correct)
router.get('/mark-attendance', (req, res) => {
    const { subject_id, date } = req.query;
    const subjectsSql = "SELECT * FROM Subjects";
    db.all(subjectsSql, [], (err, subjects) => {
        if (err) { return res.status(500).send("Error fetching subjects."); }
        if (!subject_id || !date) { return res.render('faculty/mark-attendance', { subjects, students: null, selectedDate: date || new Date().toISOString().slice(0,10) }); }
        
        const subjectDeptSql = "SELECT department FROM Subjects WHERE subject_id = ?";
        db.get(subjectDeptSql, [subject_id], (err, subject) => {
            if (err || !subject) { return res.status(500).send("Could not find the selected subject."); }
            
            const studentsSql = "SELECT * FROM Students WHERE department = ?";
            db.all(studentsSql, [subject.department], (err, students) => {
                if (err) { return res.status(500).send("Error fetching students for the department."); }
                res.render('faculty/mark-attendance', { subjects, students, selectedSubjectId: subject_id, selectedDate: date });
            });
        });
    });
});
router.get('/add-result', (req, res) => {
    const { subject_id } = req.query;
    const subjectsSql = "SELECT * FROM Subjects";
    db.all(subjectsSql, [], (err, subjects) => {
        if (err) { return res.status(500).send("Error fetching subjects."); }
        if (!subject_id) { return res.render('faculty/add-result', { subjects, students: null }); }

        const subjectDeptSql = "SELECT department FROM Subjects WHERE subject_id = ?";
        db.get(subjectDeptSql, [subject_id], (err, subject) => {
            if (err || !subject) { return res.status(500).send("Could not find subject."); }
            const studentsSql = "SELECT * FROM Students WHERE department = ?";
            db.all(studentsSql, [subject.department], (err, students) => {
                if (err) { return res.status(500).send("Error fetching students."); }
                res.render('faculty/add-result', { subjects, students, selectedSubjectId: subject_id });
            });
        });
    });
});

// ROUTE 5: Save the attendance data (FIXED ASYNC/AWAIT LOGIC)
router.post('/save-attendance', async (req, res) => {
    const { subject_id, date, attendance } = req.body;
    if (!attendance) { return res.status(400).send("No attendance data submitted."); }
    
    try {
        await dbRun("BEGIN TRANSACTION;");
        const insertPromises = Object.entries(attendance).map(([student_id, status]) => {
            const sql = "INSERT INTO Attendance (student_id, subject_id, date, status) VALUES (?, ?, ?, ?)";
            return dbRun(sql, [student_id, subject_id, date, status]);
        });
        await Promise.all(insertPromises);
        await dbRun("COMMIT;");
        
        res.redirect('/faculty/dashboard');

    } catch (err) {
        console.error("Failed to save attendance:", err.message);
        await dbRun("ROLLBACK;").catch(e => console.error("Rollback failed:", e.message));
        res.status(500).send("An error occurred while saving attendance.");
    }
});


// ROUTE 7: Save the result data (FIXED ASYNC/AWAIT LOGIC)
router.post('/save-result', async (req, res) => {
    const { subject_id, results } = req.body;
    if (!results) { return res.status(400).send("No results data submitted."); }

    try {
        await dbRun("BEGIN TRANSACTION;");

        const insertPromises = Object.entries(results).map(([student_id, data]) => {
            const sql = "INSERT INTO Results (student_id, subject_id, marks, grade) VALUES (?, ?, ?, ?)";
            return dbRun(sql, [student_id, subject_id, data.marks, data.grade]);
        });

        await Promise.all(insertPromises);
        await dbRun("COMMIT;");

        res.redirect('/faculty/dashboard');

    } catch (err) {
        console.error("Failed to save results:", err.message);
        await dbRun("ROLLBACK;").catch(e => console.error("Rollback failed:", e.message));
        res.status(500).send("Failed to save results.");
    }
});

module.exports = router;