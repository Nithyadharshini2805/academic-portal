const pool = require('./config/db');

async function updatePasswords() {
  try {
    const hash = "$2a$10$ZB7Fh/v17roIrUFIK6YL.ZYdctWWvCeuqlxdyzoA.x3Qd0p.";
    await pool.query('UPDATE Users SET password = $1', [hash]);
    console.log('Successfully updated all passwords to password123');
  } catch (error) {
    console.error('Failed to update passwords:', error);
  } finally {
    pool.end();
  }
}

updatePasswords();
