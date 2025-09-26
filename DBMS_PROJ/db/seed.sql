-- db/seed.sql (With Sample Attendance & Results)

-- Clear all tables
DELETE FROM Attendance;
DELETE FROM Results;
DELETE FROM Students;
DELETE FROM Subjects;
DELETE FROM Users;

-- Create users
INSERT INTO Users (username, password, role) VALUES
('admin', 'password123', 'faculty'),
('Rishi', 'password123', 'student');

-- Create subjects
INSERT INTO Subjects (subject_name, department) VALUES
('Database Management Systems', 'AI&DS'), -- subject_id = 1
('Data Structures', 'CS');                 -- subject_id = 2

-- Create students
INSERT INTO Students (name, roll_no, class, department, user_id) VALUES
('Rishikesh Mudaliyar', '124A8059', 'SE-AI&DS', 'AI&DS', 2), -- student_id = 1, linked to 'Rishi' user
('Soham Mayenkar', '124A8051', 'SE-AI&DS', 'AI&DS', NULL),   -- student_id = 2
('Nandini Londe', '124A8047', 'SE-AI&DS', 'CS', NULL);         -- student_id = 3

-- ADD SAMPLE ATTENDANCE DATA for student_id 1
INSERT INTO Attendance (student_id, subject_id, date, status) VALUES
(1, 1, '2025-09-24', 'Present'),
(1, 1, '2025-09-25', 'Present'),
(1, 1, '2025-09-26', 'Absent');

-- ADD SAMPLE RESULT DATA for student_id 1
INSERT INTO Results (student_id, subject_id, marks, grade) VALUES
(1, 1, 85, 'A'),
(1, 2, 78, 'B+');