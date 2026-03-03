// JWT Configuration
module.exports = {
  // Secret key for signing JWT tokens
  secretKey: 'your-super-secret-key-12345',
  
  // Token expiration time (1 hour as per requirement)
  expiresIn: '1h',
  
  // Algorithm for signing
  algorithm: 'HS256'
};

