// ===============================================
// User Management CRUD API Server
// ===============================================
// Assignment: User Management REST API (Node.js)
// Tech Stack: Node.js, Express.js, JWT, JSON file
// Architecture: MVC Pattern
// ===============================================

const express = require('express');

// Import middleware
const loggerMiddleware = require('./middleware/loggerMiddleware');

// Import routes
const userRoutes = require('./routes/userRoutes');

// Initialize Express app
const app = express();

// Define port
const PORT = process.env.PORT || 3000;

// ===============================================
// Middleware Setup
// ===============================================

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Apply custom logger middleware to all routes
app.use(loggerMiddleware);

// ===============================================
// Routes Setup
// ===============================================

// User routes - mounted at /api/users
app.use('/api/users', userRoutes);

// Root route - API information
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to User Management CRUD API',
    version: '1.0.0',
    endpoints: {
      'POST /api/users/login': 'Login user (Public)',
      'POST /api/users': 'Create new user (Public)',
      'GET /api/users': 'Get all users (Protected)',
      'GET /api/users/:id': 'Get user by ID (Protected)',
      'PUT /api/users/:id': 'Update user by ID (Protected)',
      'DELETE /api/users/:id': 'Delete user by ID (Protected)'
    },
    authentication: 'JWT Bearer Token required for protected routes',
    note: 'Send token in header: Authorization: Bearer <token>'
  });
});

// ===============================================
// Error Handling
// ===============================================

// 404 - Route not found
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Not Found',
    error: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: err.message
  });
});

// ===============================================
// Start Server
// ===============================================

app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════');
  console.log('         🚀 User Management CRUD API Server 🚀         ');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`   Server running on: http://localhost:${PORT}`);
  console.log('═══════════════════════════════════════════════════════');
  console.log('   Available Endpoints:');
  console.log('   ─────────────────────────────────────────────────────');
  console.log('   PUBLIC ROUTES (No Auth Required):');
  console.log('   POST   /api/users/login    - Login & get JWT token');
  console.log('   POST   /api/users          - Create new user');
  console.log('   ─────────────────────────────────────────────────────');
  console.log('   PROTECTED ROUTES (JWT Required):');
  console.log('   GET    /api/users          - Get all users');
  console.log('   GET    /api/users/:id      - Get user by ID');
  console.log('   PUT    /api/users/:id      - Update user');
  console.log('   DELETE /api/users/:id      - Delete user');
  console.log('═══════════════════════════════════════════════════════');
  console.log('   Test Credentials:');
  console.log('   Email: john@example.com | Password: password123');
  console.log('   Email: jane@example.com | Password: password456');
  console.log('═══════════════════════════════════════════════════════\n');
});

module.exports = app;
