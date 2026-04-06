const pool    = require('../config/db');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, department, subject } = req.body;

    if (!name || !email || !password || !role)
      return res.status(400).json({ error: 'Name, email, password and role are required' });

    const [existing] = await pool.query('SELECT id FROM Users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'Email already in use' });

    const hash = await bcrypt.hash(password, 10);
    const [uRes] = await pool.query(
      'INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)',
      [name, email, hash, role]
    );
    const userId = uRes.insertId;

    if (role === 'Student') {
      await pool.query(
        'INSERT INTO Students (user_id, department, year) VALUES (?,?,1)',
        [userId, department || 'General']
      );
    } else if (role === 'Teacher') {
      await pool.query(
        'INSERT INTO Teachers (user_id, subject) VALUES (?,?)',
        [userId, subject || 'General']
      );
    }

    res.status(201).json({ message: 'Account created successfully', userId });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    const [users] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(400).json({ error: 'Invalid email or password' });

    const user      = users[0];
    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ error: 'Invalid email or password' });

    if (user.status === 'Inactive')
      return res.status(403).json({ error: 'Account is inactive. Contact admin.' });

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      role:  user.role,
      name:  user.name,
      id:    user.id,
    });
  } catch (error) {
    next(error);
  }
};
