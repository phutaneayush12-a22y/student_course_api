const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'postgres', // ⚠️ CHANGE THIS to your PostgreSQL password
    database: 'student_course_db',
});

async function fixHash() {
    // Generate correct hash for 'admin123'
    const correctHash = bcrypt.hashSync('admin123', 10);
    console.log('Setting password hash to:', correctHash);
    
    try {
        // Update all users
        await pool.query('UPDATE users SET password = $1', [correctHash]);
        console.log('✅ Updated all users');
        
        // Verify
        const result = await pool.query('SELECT username, password FROM users');
        result.rows.forEach(row => {
            const isValid = bcrypt.compareSync('admin123', row.password);
            console.log(`${row.username}: hash starts with ${row.password.substring(0, 20)}... -> ${isValid ? '✅ VALID' : '❌ INVALID'}`);
        });
        
        await pool.end();
    } catch (err) {
        console.error('Error:', err);
    }
}

fixHash();