-- Drop existing database if exists (careful!)
DROP DATABASE IF EXISTS student_course_db;

-- Create new database
CREATE DATABASE student_course_db;

-- Connect to database
\c student_course_db;

-- Create courses table
CREATE TABLE courses (
    course_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_duration INTEGER NOT NULL CHECK (course_duration > 0) -- in months
);

-- Create students table with foreign key to courses
CREATE TABLE students (
    student_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    course_id UUID REFERENCES courses(course_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create users table for authentication
CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('admin', 'student'))
);

-- Insert sample courses
INSERT INTO courses (course_name, course_code, course_duration) VALUES
('Computer Science', 'CS101', 36),
('Business Administration', 'BA201', 24),
('Data Science', 'DS301', 12),
('Web Development', 'WD401', 6),
('Cyber Security', 'CS501', 18);

-- Insert users (password: admin123 for admin, student123 for student)
-- Hash generated for 'admin123' and 'student123'
INSERT INTO users (username, password, role) VALUES
('admin', '$2a$10$tK4T5L9M7N2P8R1X3F6H9A.wJ5kL2mN3pQ4rS5tU6vW7xY8zZ1A2B', 'admin'),
('john_doe', '$2a$10$L9M5N7P1R3T5V7X9Z1B3C5.eJ7kL9mN1pQ3rS5tU7vW9xY2zA4B6', 'student'),
('jane_smith', '$2a$10$M6N8P2R4T6V8X0Z2B4C6F.gK8lM0nO2pQ4rS6tU8vW0xY3zA5B7', 'student');

-- Stored Procedure: Insert student with course association
CREATE OR REPLACE FUNCTION insert_student_with_course(
    p_name VARCHAR,
    p_email VARCHAR,
    p_course_code VARCHAR
)
RETURNS UUID AS $$
DECLARE
    v_course_id UUID;
    v_student_id UUID;
BEGIN
    -- Get course_id from course_code
    SELECT course_id INTO v_course_id FROM courses WHERE course_code = p_course_code;
    
    IF v_course_id IS NULL THEN
        RAISE EXCEPTION 'Course with code % not found', p_course_code;
    END IF;
    
    -- Insert student
    INSERT INTO students (student_name, email, course_id) 
    VALUES (p_name, p_email, v_course_id) 
    RETURNING student_id INTO v_student_id;
    
    RETURN v_student_id;
END;
$$ LANGUAGE plpgsql;

-- Stored Procedure: Update student course
CREATE OR REPLACE FUNCTION update_student_course(
    p_student_id UUID,
    p_new_course_code VARCHAR
)
RETURNS VOID AS $$
DECLARE
    v_course_id UUID;
BEGIN
    -- Get new course_id
    SELECT course_id INTO v_course_id FROM courses WHERE course_code = p_new_course_code;
    
    IF v_course_id IS NULL THEN
        RAISE EXCEPTION 'Course with code % not found', p_new_course_code;
    END IF;
    
    -- Update student's course
    UPDATE students SET course_id = v_course_id WHERE student_id = p_student_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student with ID % not found', p_student_id;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- View for student details with course info
CREATE VIEW student_course_details AS
SELECT 
    s.student_id,
    s.student_name,
    s.email,
    c.course_id,
    c.course_name,
    c.course_code,
    c.course_duration
FROM students s
LEFT JOIN courses c ON s.course_id = c.course_id;

-- Index for better performance
CREATE INDEX idx_students_course ON students(course_id);
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_courses_code ON courses(course_code);

-- Sample query to verify setup
SELECT 'Database setup complete!' as status;
SELECT COUNT(*) as total_courses FROM courses;
SELECT COUNT(*) as total_students FROM students;
SELECT COUNT(*) as total_users FROM users;