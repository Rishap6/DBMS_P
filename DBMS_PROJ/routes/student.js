// routes/student.js (FINAL CORRECTED VERSION)
const express = require('express');
const router = express.Router();
const db = require('../db/db');
const path = require('path');
const ejs = require('ejs');

// 💡 PDF FIX: Use path.join to reliably load the module
const generatePdf = require(path.join(__dirname, '..', 'utils', 'reportGenerator'));

// Middleware to ensure the user is a logged-in student
router.use((req, res, next) => {
    if (req.session.user && req.session.user.role === 'student') {
        next();
    } else {
        res.redirect('/login');
    }
});

// ROUTE 1: Display the student dashboard
router.get('/dashboard', (req, res) => {
    const userId = req.session.user.id; 

    // 1. Find the student's details
    const studentDetailsSql = "SELECT * FROM Students WHERE user_id = ?";
    
    db.get(studentDetailsSql, [userId], (err, student) => {
        if (err) { 
            console.error("SQL Error (Details):", err.message);
            return res.status(500).send("Error fetching student details."); 
        }
        if (!student) {
            return res.status(500).send("Could not find student details linked to this user account.");
        }

        const studentId = student.student_id; 

        // 2. Query to fetch attendance records (FIXED SYNTAX)
        const attendanceSql = `SELECT a.date, a.status, s.subject_name 
FROM Attendance a
JOIN Subjects s ON a.subject_id = s.subject_id
WHERE a.student_id = ?
ORDER BY a.date DESC`;
        
        // 3. Query to fetch result records (FIXED SYNTAX)
        const resultsSql = `SELECT r.marks, r.grade, s.subject_name
FROM Results r
JOIN Subjects s ON r.subject_id = s.subject_id
WHERE r.student_id = ?`;

        db.all(attendanceSql, [studentId], (err, attendance) => {
            if (err) { 
                console.error("SQL ERROR (Attendance):", err.message);
                return res.status(500).send("Error fetching attendance."); 
            }

            db.all(resultsSql, [studentId], (err, results) => {
                if (err) { 
                    console.error("SQL ERROR (Results):", err.message);
                    return res.status(500).send("Error fetching results."); 
                }

                res.render('student/dashboard', {
                    student: student,
                    attendance: attendance,
                    results: results
                });
            });
        });
    });
});


// ROUTE 2: Generate the PDF report
router.get('/report', (req, res) => {
    const userId = req.session.user.id;
    const studentDetailsSql = "SELECT * FROM Students WHERE user_id = ?";
    
    db.get(studentDetailsSql, [userId], (err, student) => {
        if (err || !student) {
            return res.status(500).send("Could not find student details linked to this user account.");
        }

        const studentId = student.student_id;
        // FIXED SYNTAX: Ensure SELECT is flush left
        const attendanceSql = `SELECT a.date, a.status, s.subject_name 
FROM Attendance a
JOIN Subjects s ON a.subject_id = s.subject_id
WHERE a.student_id = ?
ORDER BY a.date DESC`;
        
        // FIXED SYNTAX: Ensure SELECT is flush left
        const resultsSql = `SELECT r.marks, r.grade, s.subject_name
FROM Results r
JOIN Subjects s ON r.subject_id = s.subject_id
WHERE r.student_id = ?`;

        db.all(attendanceSql, [studentId], (err, attendance) => {
            if (err) { 
                console.error("SQL ERROR (Attendance):", err.message);
                return res.status(500).send("Error fetching attendance."); 
            }
            db.all(resultsSql, [studentId], async (err, results) => {
                if (err) { 
                    console.error("SQL ERROR (Results):", err.message);
                    return res.status(500).send("Error fetching results."); 
                }

                try {
                    // Render the EJS template to HTML
                    const filePath = path.join(__dirname, '../views/student/report.ejs');
                    const html = await ejs.renderFile(filePath, { student, attendance, results });

                    // Generate the PDF from the HTML
                    const pdfBuffer = await generatePdf(html);

                    // Set headers to download the file
                    res.setHeader('Content-Type', 'application/pdf');
                    res.setHeader('Content-Disposition', `attachment; filename=${student.name}_report.pdf`);
                    res.send(pdfBuffer);

                } catch (pdfErr) {
                    console.error("PDF generation failed:", pdfErr);
                    res.status(500).send("Failed to generate PDF report.");
                }
            });
        });
    });
});


module.exports = router;