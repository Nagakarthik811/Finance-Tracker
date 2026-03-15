const express = require('express');
const verifyToken = require('../middleware/auth');

module.exports = (connection) => {
  const router = express.Router();

  // Add income
  router.post('/add', verifyToken, (req, res) => {
    const { amount, source, frequency, date } = req.body;
    const userId = req.userId;

    if (!amount || !source || !frequency || !date) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    connection.query('INSERT INTO income SET ?', {
      user_id: userId,
      amount,
      source,
      frequency,
      date
    }, (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(201).json({ message: 'Income added successfully', incomeId: result.insertId });
    });
  });

  // Get all income for user
  router.get('/', verifyToken, (req, res) => {
    const userId = req.userId;

    connection.query('SELECT * FROM income WHERE user_id = ? ORDER BY date DESC', [userId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Update income
  router.put('/update/:id', verifyToken, (req, res) => {
    const { amount, source, frequency, date } = req.body;
    const incomeId = req.params.id;
    const userId = req.userId;

    connection.query('UPDATE income SET amount = ?, source = ?, frequency = ?, date = ? WHERE id = ? AND user_id = ?',
      [amount, source, frequency, date, incomeId, userId], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({ message: 'Income record not found' });
        }

        res.status(200).json({ message: 'Income updated successfully' });
      });
  });

  // Delete income
  router.delete('/delete/:id', verifyToken, (req, res) => {
    const incomeId = req.params.id;
    const userId = req.userId;

    connection.query('DELETE FROM income WHERE id = ? AND user_id = ?', [incomeId, userId], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Income record not found' });
      }

      res.status(200).json({ message: 'Income deleted successfully' });
    });
  });

  // Get income summary
  router.get('/summary/total', verifyToken, (req, res) => {
    const userId = req.userId;

    connection.query(`
      SELECT 
        source,
        frequency,
        SUM(amount) as total
      FROM income
      WHERE user_id = ?
      GROUP BY source, frequency
      ORDER BY created_at DESC
    `, [userId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  return router;
};
