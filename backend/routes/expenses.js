const express = require('express');
const verifyToken = require('../middleware/auth');

module.exports = (connection) => {
  const router = express.Router();

  // Add expense
  router.post('/add', verifyToken, (req, res) => {
    const { amount, category, description, date } = req.body;
    const userId = req.userId;

    if (!amount || !category || !date) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    connection.query('INSERT INTO expenses SET ?', {
      user_id: userId,
      amount,
      category,
      description: description || '',
      date
    }, (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(201).json({ message: 'Expense added successfully', expenseId: result.insertId });
    });
  });

  // Get all expenses for user
  router.get('/', verifyToken, (req, res) => {
    const userId = req.userId;

    connection.query('SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC', [userId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Get expenses by category
  router.get('/category/:category', verifyToken, (req, res) => {
    const userId = req.userId;
    const { category } = req.params;

    connection.query('SELECT * FROM expenses WHERE user_id = ? AND category = ? ORDER BY date DESC', [userId, category], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Update expense
  router.put('/update/:id', verifyToken, (req, res) => {
    const { amount, category, description, date } = req.body;
    const expenseId = req.params.id;
    const userId = req.userId;

    connection.query('UPDATE expenses SET amount = ?, category = ?, description = ?, date = ? WHERE id = ? AND user_id = ?',
      [amount, category, description, date, expenseId, userId], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({ message: 'Expense not found' });
        }

        res.status(200).json({ message: 'Expense updated successfully' });
      });
  });

  // Delete expense
  router.delete('/delete/:id', verifyToken, (req, res) => {
    const expenseId = req.params.id;
    const userId = req.userId;

    connection.query('DELETE FROM expenses WHERE id = ? AND user_id = ?', [expenseId, userId], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Expense not found' });
      }

      res.status(200).json({ message: 'Expense deleted successfully' });
    });
  });

  // Get expenses summary
  router.get('/summary/monthly', verifyToken, (req, res) => {
    const userId = req.userId;

    connection.query(`
      SELECT 
        category,
        DATE_FORMAT(date, '%Y-%m') as month,
        SUM(amount) as total
      FROM expenses
      WHERE user_id = ?
      GROUP BY category, DATE_FORMAT(date, '%Y-%m')
      ORDER BY date DESC
    `, [userId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  return router;
};
