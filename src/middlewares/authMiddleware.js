const jwt = require('jsonwebtoken');
const { responseError } = require('../helpers/payload');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return responseError(res, 'Unauthorized', null, 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return responseError(res, 'Invalid token', error, 401);
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return responseError(res, 'Forbidden: Admin only', null, 403);
  }
};

module.exports = { authMiddleware, adminMiddleware };
