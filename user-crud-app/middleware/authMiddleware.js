// Authentication Middleware
// Verifies JWT token for protected routes

const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwtConfig');

const authMiddleware = (req, res, next) => {
  try {
    // Get authorization header
    const authHeader = req.headers.authorization;
    
    // Check if authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
        error: 'Authorization header is missing'
      });
    }
    
    // Check if it follows Bearer token format
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token format.',
        error: 'Token must be in format: Bearer <token>'
      });
    }
    
    // Extract the token (remove 'Bearer ' prefix)
    const token = authHeader.split(' ')[1];
    
    // Check if token exists after Bearer
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token is empty.',
        error: 'No token found after Bearer'
      });
    }
    
    // Verify the token
    const decoded = jwt.verify(token, jwtConfig.secretKey);
    
    // Attach decoded user info to request object
    req.user = decoded;
    
    // Proceed to next middleware/route handler
    next();
    
  } catch (error) {
    // Handle specific JWT errors
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token has expired.',
        error: 'Please login again to get a new token'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token.',
        error: 'Token verification failed'
      });
    }
    
    // Handle other errors
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication',
      error: error.message
    });
  }
};

module.exports = authMiddleware;
