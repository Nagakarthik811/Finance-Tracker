const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// MySQL Connection
const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'finance_tracker'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL: ' + err.stack);
    return;
  }
  console.log('Connected to MySQL with threadId: ' + connection.threadId);
});

// Import routes
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const incomeRoutes = require('./routes/income');
const budgetRoutes = require('./routes/budget');
const transactionRoutes = require('./routes/transactions');

// Use routes
app.use('/api/auth', authRoutes(connection));
app.use('/api/expenses', expenseRoutes(connection));
app.use('/api/income', incomeRoutes(connection));
app.use('/api/budget', budgetRoutes(connection));
app.use('/api/transactions', transactionRoutes(connection));

// Basic route
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/../frontend/index.html');
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
