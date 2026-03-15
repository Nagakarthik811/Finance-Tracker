const express = require('express');
const verifyToken = require('../middleware/auth');

module.exports = (connection) => {
  const router = express.Router();

  // Get summary - MUST BE BEFORE /:id/:type route
  router.get('/summary/overview', verifyToken, (req, res) => {
    const userId = req.userId;
    const currentMonth = new Date().toISOString().slice(0, 7);

    connection.query(`
      SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM income WHERE user_id = ?) as total_income,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE user_id = ?) as total_expenses,
        (SELECT COALESCE(SUM(amount), 0) FROM income WHERE user_id = ? AND DATE_FORMAT(date, '%Y-%m') = ?) as monthly_income,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE user_id = ? AND DATE_FORMAT(date, '%Y-%m') = ?) as monthly_expenses
    `, [userId, userId, userId, currentMonth, userId, currentMonth], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      const data = results[0];
      res.status(200).json({
        totalIncome: data.total_income,
        totalExpenses: data.total_expenses,
        monthlyIncome: data.monthly_income,
        monthlyExpenses: data.monthly_expenses,
        balance: data.total_income - data.total_expenses,
        monthlyBalance: data.monthly_income - data.monthly_expenses
      });
    });
  });

  // Get all transactions (expenses and income)
  router.get('/', verifyToken, (req, res) => {
    const userId = req.userId;
    const { type, category, searchTerm, startDate, endDate } = req.query;

    let query = '';
    let params = [];

    if (type === 'expense') {
      query = `
        SELECT 
          e.id,
          'expense' as type,
          e.amount,
          e.category,
          e.description,
          e.date
        FROM expenses e
        WHERE e.user_id = ?
      `;
      params.push(userId);

      if (category) {
        query += ' AND e.category = ?';
        params.push(category);
      }

      if (searchTerm) {
        query += ' AND (e.description LIKE ? OR e.category LIKE ?)';
        params.push(`%${searchTerm}%`, `%${searchTerm}%`);
      }

      if (startDate && endDate) {
        query += ' AND e.date BETWEEN ? AND ?';
        params.push(startDate, endDate);
      }
    } else if (type === 'income') {
      query = `
        SELECT 
          i.id,
          'income' as type,
          i.amount,
          i.source as category,
          i.frequency as description,
          i.date
        FROM income i
        WHERE i.user_id = ?
      `;
      params.push(userId);

      if (searchTerm) {
        query += ' AND (i.source LIKE ? OR i.frequency LIKE ?)';
        params.push(`%${searchTerm}%`, `%${searchTerm}%`);
      }

      if (startDate && endDate) {
        query += ' AND i.date BETWEEN ? AND ?';
        params.push(startDate, endDate);
      }
    } else {
      // Get both expenses and income
      query = `
        (
          SELECT 
            e.id,
            'expense' as type,
            e.amount,
            e.category,
            e.description,
            e.date
          FROM expenses e
          WHERE e.user_id = ?
      `;
      params.push(userId);

      if (category) {
        query += ' AND e.category = ?';
        params.push(category);
      }

      if (searchTerm) {
        query += ' AND (e.description LIKE ? OR e.category LIKE ?)';
        params.push(`%${searchTerm}%`, `%${searchTerm}%`);
      }

      if (startDate && endDate) {
        query += ' AND e.date BETWEEN ? AND ?';
        params.push(startDate, endDate);
      }

      query += `
        )
        UNION ALL
        (
          SELECT 
            i.id,
            'income' as type,
            i.amount,
            i.source as category,
            i.frequency as description,
            i.date
          FROM income i
          WHERE i.user_id = ?
      `;
      params.push(userId);

      if (searchTerm) {
        query += ' AND (i.source LIKE ? OR i.frequency LIKE ?)';
        params.push(`%${searchTerm}%`, `%${searchTerm}%`);
      }

      if (startDate && endDate) {
        query += ' AND i.date BETWEEN ? AND ?';
        params.push(startDate, endDate);
      }

      query += ')';
    }

    query += ' ORDER BY date DESC';

    connection.query(query, params, (err, results) => {
      if (err) {
        console.error('Transaction query error:', err);
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(200).json(results);
    });
  });

  // Get transaction by ID
  router.get('/:id/:type', verifyToken, (req, res) => {
    const { id, type } = req.params;
    const userId = req.userId;

    if (type === 'expense') {
      connection.query('SELECT * FROM expenses WHERE id = ? AND user_id = ?', [id, userId], (err, results) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        if (results.length === 0) {
          return res.status(404).json({ message: 'Transaction not found' });
        }

        res.status(200).json(results[0]);
      });
    } else if (type === 'income') {
      connection.query('SELECT * FROM income WHERE id = ? AND user_id = ?', [id, userId], (err, results) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        if (results.length === 0) {
          return res.status(404).json({ message: 'Transaction not found' });
        }

        res.status(200).json(results[0]);
      });
    }
  });

  return router;
};
