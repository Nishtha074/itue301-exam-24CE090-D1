const jwt = require('jsonwebtoken');

const authGuard = (req, res, next) => {
  let token;

  // Check if header starts with Bearer
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkeyforleavemanagement123!@#');

      // Attach user info to request object
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role
      };

      return next();
    } catch (error) {
      console.error('Token verification error:', error.message);
      return res.status(401).json({ message: 'Unauthorized' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

module.exports = authGuard;
