const jwt = require('jsonwebtoken');

// Middleware to verify JWT Token
exports.verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Access Denied. No token provided.' });

  try {
    const bearer = token.split(' ')[1]; // Format: Bearer <token>
    const verified = jwt.verify(bearer || token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid Token' });
  }
};

// Middleware to check specific Roles
exports.checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access Denied. Insufficient permissions.' });
    }
    next();
  };
};
