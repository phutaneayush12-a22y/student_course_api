const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
app.use(express.static('public'));

// Database connection - UPDATE THIS PASSWORD
const pool = new Pool({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'postgres', 
    database: 'student_course_db',
});

// Test database on startup
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ Database connection FAILED:', err.message);
        console.log('⚠️ Make sure PostgreSQL is running and password is correct');
    } else {
        console.log('✅ Database connected successfully');
    }
});

// LOGIN endpoint
app.post('/api/login', async (req, res) => {
    console.log('📝 Login attempt:', req.body.username);
    const { username, password } = req.body;
    
    try {
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = result.rows[0];
        
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        
        const passwordMatch = bcrypt.compareSync(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Wrong password' });
        }
        
        const token = jwt.sign(
            { id: user.user_id, username: user.username, role: user.role },
            'secretkey123',
            { expiresIn: '24h' }
        );
        
        res.json({ token, role: user.role, username: user.username });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Get all students with course info
app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT s.student_id, s.student_name, s.email, s.created_at,
                   c.course_name, c.course_code, c.course_duration
            FROM students s
            LEFT JOIN courses c ON s.course_id = c.course_id
            ORDER BY s.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM courses ORDER BY course_name');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add new student
app.post('/api/students', async (req, res) => {
    const { student_name, email, course_code } = req.body;
    
    if (!student_name || !email || !course_code) {
        return res.status(400).json({ error: 'All fields required' });
    }
    
    try {
        // Get course ID
        const course = await pool.query('SELECT course_id FROM courses WHERE course_code = $1', [course_code]);
        if (course.rows.length === 0) {
            return res.status(400).json({ error: 'Course not found' });
        }
        
        // Check if email exists
        const existing = await pool.query('SELECT email FROM students WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        // Insert student
        const studentId = require('crypto').randomUUID();
        await pool.query(
            'INSERT INTO students (student_id, student_name, email, course_id, created_at) VALUES ($1, $2, $3, $4, NOW())',
            [studentId, student_name, email, course.rows[0].course_id]
        );
        
        res.json({ success: true, message: 'Student added', student_id: studentId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete student
app.delete('/api/students/:id', async (req, res) => {
    const { id } = req.params;
    const { cascade } = req.query;
    
    try {
        if (cascade !== 'true') {
            const check = await pool.query('SELECT course_id FROM students WHERE student_id = $1', [id]);
            if (check.rows[0]?.course_id) {
                return res.status(400).json({ error: 'Student is enrolled. Use ?cascade=true to force delete' });
            }
        }
        
        await pool.query('DELETE FROM students WHERE student_id = $1', [id]);
        res.json({ success: true, message: 'Student deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update student
app.put('/api/students/:id', async (req, res) => {
    const { id } = req.params;
    const { student_name, email, course_code } = req.body;
    
    try {
        let updates = [];
        let values = [];
        let counter = 1;
        
        if (student_name) {
            updates.push(`student_name = $${counter++}`);
            values.push(student_name);
        }
        if (email) {
            updates.push(`email = $${counter++}`);
            values.push(email);
        }
        if (course_code) {
            const course = await pool.query('SELECT course_id FROM courses WHERE course_code = $1', [course_code]);
            if (course.rows.length === 0) {
                return res.status(400).json({ error: 'Course not found' });
            }
            updates.push(`course_id = $${counter++}`);
            values.push(course.rows[0].course_id);
        }
        
        values.push(id);
        await pool.query(`UPDATE students SET ${updates.join(', ')} WHERE student_id = $${counter}`, values);
        res.json({ success: true, message: 'Student updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', time: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔑 Login with: admin / admin123\n`);
});