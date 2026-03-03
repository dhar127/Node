// User Routes
// Defines all API endpoints for user operations

const express = require('express');
const router = express.Router();

// Import controller
const userController = require('../controllers/userController');

// Import auth middleware
const authMiddleware = require('../middleware/authMiddleware');

// ============================================
// PUBLIC ROUTES (No authentication required)
// ============================================

// POST /api/users/login - Login user and get JWT token
router.post('/login', userController.loginUser);

// POST /api/users - Create a new user (Registration)
router.post('/', userController.createUser);

// ============================================
// PROTECTED ROUTES (JWT authentication required)
// ============================================

// GET /api/users - Fetch all users
router.get('/', authMiddleware, userController.getAllUsers);

// GET /api/users/:id - Fetch user by ID
router.get('/:id', authMiddleware, userController.getUserById);

// PUT /api/users/:id - Update user by ID
router.put('/:id', authMiddleware, userController.updateUser);

// DELETE /api/users/:id - Delete user by ID
router.delete('/:id', authMiddleware, userController.deleteUser);

module.exports = router;
