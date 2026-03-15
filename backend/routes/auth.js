const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/auth');

module.exports = (connection) => {
  const router = express.Router();

  // Register
  router.post('/register', (req, res) => {
    const { email, password, fullName } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if user exists
    connection.query('SELECT email FROM users WHERE email = ?', [email], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (results.length > 0) {
        return res.status(409).json({ message: 'Email is already in use' });
      }

      // Hash password
      bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        // Insert user
        connection.query('INSERT INTO users SET ?', { email, password: hashedPassword, full_name: fullName }, (err, result) => {
          if (err) {
            return res.status(500).json({ message: 'Server error' });
          }

          res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
        });
      });
    });
  });

  // Login
  router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    connection.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (results.length === 0) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const user = results[0];

      bcrypt.compare(password, user.password, (err, isMatch) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        if (!isMatch) {
          return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'your_secret_key_here_change_it_in_production', {
          expiresIn: '7d'
        });

        res.status(200).json({ message: 'Login successful', token, userId: user.id, email: user.email, fullName: user.full_name });
      });
    });
  });

  // Get user profile
  router.get('/profile', verifyToken, (req, res) => {
    connection.query('SELECT id, email, full_name FROM users WHERE id = ?', [req.userId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.status(200).json(results[0]);
    });
  });

  return router;
};
