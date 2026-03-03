// User Controller
// Handles all user-related operations

const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwtConfig');

// Path to the user.json file (mock database)
const userFilePath = path.join(__dirname, '../model/user.json');

// Helper function to read users from JSON file
const readUsersFromFile = () => {
  try {
    const data = fs.readFileSync(userFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading user file:', error);
    return [];
  }
};

// Helper function to write users to JSON file
const writeUsersToFile = (users) => {
  try {
    fs.writeFileSync(userFilePath, JSON.stringify(users, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing to user file:', error);
    return false;
  }
};

// Helper function to generate new ID
const generateNewId = (users) => {
  if (users.length === 0) return 1;
  const maxId = Math.max(...users.map(user => user.id));
  return maxId + 1;
};

// ============================================
// LOGIN API
// POST /api/users/login
// ============================================
const loginUser = (req, res) => {
  try {
    const { useremail, password } = req.body;
    
    // Validate input
    if (!useremail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Bad Request',
        error: 'Email and password are required'
      });
    }
    
    // Read users from file
    const users = readUsersFromFile();
    
    // Find user by email
    const user = users.find(u => u.useremail === useremail);
    
    // Check if user exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
        error: 'Invalid email or password'
      });
    }
    
    // Check password (plain text comparison for simplicity)
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
        error: 'Invalid email or password'
      });
    }
    
    // Generate JWT token
    const tokenPayload = {
      id: user.id,
      username: user.username,
      useremail: user.useremail
    };
    
    const token = jwt.sign(tokenPayload, jwtConfig.secretKey, {
      expiresIn: jwtConfig.expiresIn,
      algorithm: jwtConfig.algorithm
    });
    
    // Return success response with token
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        id: user.id,
        username: user.username,
        useremail: user.useremail
      }
    });
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// ============================================
// CREATE USER API
// POST /api/users
// ============================================
const createUser = (req, res) => {
  try {
    const { username, useremail, password, address, mobile } = req.body;
    
    // Validate all required fields
    if (!username || !useremail || !password || !address || !mobile) {
      return res.status(400).json({
        success: false,
        message: 'Bad Request',
        error: 'All fields are required: username, useremail, password, address, mobile'
      });
    }
    
    // Read existing users
    const users = readUsersFromFile();
    
    // Check if email already exists (email must be unique)
    const emailExists = users.find(u => u.useremail === useremail);
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'Bad Request',
        error: 'Email already exists. Please use a different email.'
      });
    }
    
    // Create new user object
    const newUser = {
      id: generateNewId(users),
      username,
      useremail,
      password,
      address,
      mobile
    };
    
    // Add new user to array
    users.push(newUser);
    
    // Write to file
    const writeSuccess = writeUsersToFile(users);
    
    if (!writeSuccess) {
      return res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: 'Failed to save user data'
      });
    }
    
    // Return created user (excluding password in response for security)
    const userResponse = { ...newUser };
    delete userResponse.password;
    
    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: newUser
    });
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// ============================================
// GET ALL USERS API
// GET /api/users
// ============================================
const getAllUsers = (req, res) => {
  try {
    // Read users from file
    const users = readUsersFromFile();
    
    // Return all users
    return res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      count: users.length,
      users: users
    });
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// ============================================
// GET USER BY ID API
// GET /api/users/:id
// ============================================
const getUserById = (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // Validate ID
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Bad Request',
        error: 'Invalid user ID format'
      });
    }
    
    // Read users from file
    const users = readUsersFromFile();
    
    // Find user by ID
    const user = users.find(u => u.id === userId);
    
    // Check if user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Not Found',
        error: `User with ID ${userId} not found`
      });
    }
    
    // Return user
    return res.status(200).json({
      success: true,
      message: 'User fetched successfully',
      user: user
    });
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// ============================================
// UPDATE USER API
// PUT /api/users/:id
// ============================================
const updateUser = (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { username, useremail, password, address, mobile } = req.body;
    
    // Validate ID
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Bad Request',
        error: 'Invalid user ID format'
      });
    }
    
    // Read users from file
    const users = readUsersFromFile();
    
    // Find user index
    const userIndex = users.findIndex(u => u.id === userId);
    
    // Check if user exists
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Not Found',
        error: `User with ID ${userId} not found`
      });
    }
    
    // Check if new email already exists (if email is being updated)
    if (useremail && useremail !== users[userIndex].useremail) {
      const emailExists = users.find(u => u.useremail === useremail && u.id !== userId);
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Bad Request',
          error: 'Email already exists. Please use a different email.'
        });
      }
    }
    
    // Update user fields (only update provided fields)
    const updatedUser = {
      ...users[userIndex],
      username: username || users[userIndex].username,
      useremail: useremail || users[userIndex].useremail,
      password: password || users[userIndex].password,
      address: address || users[userIndex].address,
      mobile: mobile || users[userIndex].mobile
    };
    
    // Replace user in array
    users[userIndex] = updatedUser;
    
    // Write to file
    const writeSuccess = writeUsersToFile(users);
    
    if (!writeSuccess) {
      return res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: 'Failed to update user data'
      });
    }
    
    // Return updated user
    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: updatedUser
    });
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// ============================================
// DELETE USER API
// DELETE /api/users/:id
// ============================================
const deleteUser = (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // Validate ID
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Bad Request',
        error: 'Invalid user ID format'
      });
    }
    
    // Read users from file
    const users = readUsersFromFile();
    
    // Find user index
    const userIndex = users.findIndex(u => u.id === userId);
    
    // Check if user exists
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Not Found',
        error: `User with ID ${userId} not found`
      });
    }
    
    // Store deleted user info
    const deletedUser = users[userIndex];
    
    // Remove user from array
    users.splice(userIndex, 1);
    
    // Write to file
    const writeSuccess = writeUsersToFile(users);
    
    if (!writeSuccess) {
      return res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: 'Failed to delete user data'
      });
    }
    
    // Return success message
    return res.status(200).json({
      success: true,
      message: `User with ID ${userId} deleted successfully`,
      deletedUser: {
        id: deletedUser.id,
        username: deletedUser.username,
        useremail: deletedUser.useremail
      }
    });
    
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// Export all controller functions
module.exports = {
  loginUser,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
