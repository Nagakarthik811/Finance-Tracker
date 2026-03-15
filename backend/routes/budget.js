const express = require('express');
const verifyToken = require('../middleware/auth');

module.exports = (connection) => {
  const router = express.Router();

  // Set budget
  router.post('/set', verifyToken, (req, res) => {
    const { category, amount, month } = req.body;
    const userId = req.userId;

    if (!category || !amount || !month) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if budget already exists
    connection.query('SELECT id FROM budgets WHERE user_id = ? AND category = ? AND month = ?', 
      [userId, category, month], (err, results) => {
        if (err) {
          console.error('Budget query error:', err);
          return res.status(500).json({ message: 'Server error' });
        }

        if (results.length > 0) {
          // Update existing budget
          connection.query('UPDATE budgets SET amount = ? WHERE id = ?', 
            [amount, results[0].id], (err, result) => {
              if (err) {
                console.error('Budget update error:', err);
                return res.status(500).json({ message: 'Server error' });
              }
              res.status(200).json({ message: 'Budget updated successfully' });
            });
        } else {
          // Insert new budget
          connection.query('INSERT INTO budgets SET ?', {
            user_id: userId,
            category,
            amount,
            month
          }, (err, result) => {
            if (err) {
              console.error('Budget insert error:', err);
              return res.status(500).json({ message: 'Server error' });
            }
            res.status(201).json({ message: 'Budget set successfully', budgetId: result.insertId });
          });
        }
      });
  });

  // Get budget progress - MUST BE BEFORE /month/:month
  router.get('/progress/:month', verifyToken, (req, res) => {
    const userId = req.userId;
    const { month } = req.params;

    connection.query(`
      SELECT 
        b.category,
        b.amount as budgeted_amount,
        COALESCE(SUM(e.amount), 0) as spent_amount,
        COALESCE(SUM(e.amount), 0) / b.amount * 100 as percentage_used
      FROM budgets b
      LEFT JOIN expenses e ON e.user_id = b.user_id 
        AND e.category = b.category 
        AND DATE_FORMAT(e.date, '%Y-%m') = b.month
      WHERE b.user_id = ? AND b.month = ?
      GROUP BY b.category, b.amount
    `, [userId, month], (err, results) => {
      if (err) {
        console.error('Budget progress error:', err);
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Get budget by month
  router.get('/month/:month', verifyToken, (req, res) => {
    const userId = req.userId;
    const { month } = req.params;

    connection.query('SELECT * FROM budgets WHERE user_id = ? AND month = ?', [userId, month], (err, results) => {
      if (err) {
        console.error('Budget month error:', err);
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Get budgets for user
  router.get('/', verifyToken, (req, res) => {
    const userId = req.userId;

    connection.query('SELECT * FROM budgets WHERE user_id = ? ORDER BY month DESC', [userId], (err, results) => {
      if (err) {
        console.error('Get budgets error:', err);
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Delete budget
  router.delete('/delete/:id', verifyToken, (req, res) => {
    const budgetId = req.params.id;
    const userId = req.userId;

    connection.query('DELETE FROM budgets WHERE id = ? AND user_id = ?', [budgetId, userId], (err, result) => {
      if (err) {
        console.error('Budget delete error:', err);
        return res.status(500).json({ message: 'Server error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Budget not found' });
      }

      res.status(200).json({ message: 'Budget deleted successfully' });
    });
  });

  return router;
};
