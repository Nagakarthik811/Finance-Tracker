# Finance Tracker

A simple personal finance tracker application built with Node.js, MySQL, and pure HTML/CSS/JavaScript.

## Features

- **User Registration and Authentication**: Secure user registration and login with email verification and password hashing
- **Expense Tracking**: Record daily expenses with categories, amounts, and descriptions
- **Income Management**: Track multiple income sources with frequency options
- **Budget Management**: Set monthly budgets per category and track spending progress with visual indicators
- **Transaction History**: View, filter, and search all transactions with multiple sort options
- **Dashboard**: Overview of total income, expenses, balance, and recent transactions

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (No frameworks)
- **Backend**: Node.js with Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcryptjs for password hashing

## Project Structure

```
Finance Tracker/
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   ├── income.js
│   │   ├── budget.js
│   │   └── transactions.js
│   ├── middleware/
│   │   └── auth.js
│   └── server.js
├── frontend/
│   ├── js/
│   │   ├── utils.js
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── expenses.js
│   │   ├── income.js
│   │   ├── budget.js
│   │   └── transactions.js
│   ├── index.html
│   ├── dashboard.html
│   ├── expenses.html
│   ├── income.html
│   ├── budget.html
│   ├── transactions.html
│   └── styles.css
├── database/
│   └── schema.sql
├── package.json
├── .env
└── README.md
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Step 1: Clone or Extract Project Files

Extract the Finance Tracker folder to your desired location.

### Step 2: Install Dependencies

Navigate to the project root directory and install the required npm packages:

```bash
npm install
```

### Step 3: Setup MySQL Database

**What is this step?**
MySQL is the database where your app stores all user information, expenses, income, and budgets. We need to create the database structure (called "tables") before the app can work.

**How to do it:**

**Option A: Using Command Line (Easiest)**
1. Open Command Prompt (Windows) or Terminal (Mac/Linux)
2. Navigate to your Finance Tracker folder:
   ```bash
   cd k:\Finance Tracker
   ```
3. Run this command:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
4. When asked for a password, enter your MySQL root password (the one you set during MySQL installation)
5. If successful, you'll see no errors - the database is now created!

**Option B: Using MySQL Client (GUI - Visual Way)**
1. Open **MySQL Workbench** or **phpMyAdmin** (whichever you have installed)
2. Open the file: `database/schema.sql` (it's in your Finance Tracker folder)
3. Copy all the text from that file
4. Paste it into your MySQL client
5. Click **Execute** or **Run**
6. Done! The database is created.

**What just happened?**
- Created a database named `finance_tracker`
- Created 4 tables: `users`, `expenses`, `income`, `budgets`
- These tables are ready to store your app's data

---

### Step 4: Configure Environment Variables

**What is this step?**
Environment variables are settings that tell your app WHERE the database is and HOW to connect to it. It's like giving your app an address book with important information.

**How to do it:**

1. Go to your Finance Tracker folder
2. Find the file named `.env` (it's a configuration file)
3. Open it with any text editor (Notepad, VS Code, etc.)
4. You'll see something like this:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=finance_tracker
   PORT=3001
   JWT_SECRET=your_secret_key_here_change_it_in_production
   ```

5. **Replace these values:**
   - **DB_PASSWORD**: Enter your MySQL password
     - Example: If your password is `myPassword123`, change it to:
     ```env
     DB_PASSWORD=myPassword123
     ```
   - **JWT_SECRET**: Create any secret text (it locks your user sessions)
     - Example: `JWT_SECRET=myFinanceTrackerSecret123`

6. **Save the file** (Ctrl+S or Cmd+S)

**Example of a completed .env file:**
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=myPassword123
DB_NAME=finance_tracker
PORT=3001
JWT_SECRET=myFinanceTrackerSecret123
```

**What do these settings mean?**
- `DB_HOST=localhost` → Database is on this computer
- `DB_USER=root` → Using MySQL's main user account
- `DB_PASSWORD` → Your MySQL password (required to connect)
- `DB_NAME=finance_tracker` → Name of the database to use
- `PORT=3001` → Your app will run on port 3001
- `JWT_SECRET` → Secret code for security (make it anything you want)

---

### Step 5: Start the Server

**What is this step?**
This starts the app's "backend" - the part that handles all the logic and connects to the database. Think of it as turning on the app's engine.

**How to do it:**

1. Open Command Prompt or Terminal
2. Navigate to your Finance Tracker folder:
   ```bash
   cd k:\Finance Tracker
   ```
3. Run this command:
   ```bash
   npm start
   ```

**What you should see:**
```
Connected to MySQL with threadId: X
Server is running on http://localhost:3001
```

**If you see this, the server is working! ✅**

**If you get an error:**
- Check that MySQL is running
- Check that `.env` file has your correct password
- Try closing and opening Command Prompt again

**Important:** Keep this window/terminal open while using the app. If you close it, the app stops working!

---

### Step 6: Access the Application

**What is this step?**
This is where you actually open and use your app in a web browser.

**How to do it:**

1. Open your web browser (Chrome, Firefox, Edge, Safari, etc.)
2. Go to this address in the address bar:
   ```
   http://localhost:3001
   ```
3. Press Enter
4. You should see the **Finance Tracker Login Page** ✅

**What you'll see:**
- A login form with "email" and "password" fields
- A "Register here" link to create a new account

**Next steps:**
- Click "Register here" to create your account
- Fill in your name, email, and password
- Click "Register"
- Login with your credentials
- Start adding your expenses and income!

---

## 📝 Summary of All Steps

| Step | Action | Command |
|------|--------|---------|
| 1 | Extract files | Download and extract folder |
| 2 | Install packages | `npm install` |
| 3 | Create database | `mysql -u root -p < database/schema.sql` |
| 4 | Configure settings | Edit `.env` with your password |
| 5 | Start app | `npm start` |
| 6 | Open browser | Go to `http://localhost:3001` |

**Now you're ready to use your Finance Tracker!** 🎉

## Usage

### 1. Register a New Account

- Click on "Register here" on the login page
- Enter your full name, email, and password
- Click "Register"
- Login with your credentials

### 2. Add Expenses

- Navigate to the "Expenses" page
- Enter the expense amount, category, date, and optional description
- Click "Add Expense"
- View, edit, or delete expenses from the list

### 3. Add Income

- Navigate to the "Income" page
- Enter the income amount, source, frequency, and date
- Click "Add Income"
- Track all your income sources

### 4. Set Budgets

- Navigate to the "Budget" page
- Select a category and enter the monthly budget amount
- Click "Set Budget"
- View budget progress with visual indicators showing spending vs. budget

### 5. View Transaction History

- Navigate to the "Transactions" page
- Use filters to search by date range, type, or category
- View all expenses and income in one place

### 6. Dashboard Overview

- View your total income, expenses, and balance
- See this month's financial summary
- Check recent transactions
- Monitor budget progress for the current month

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires token)

### Expenses
- `POST /api/expenses/add` - Add expense
- `GET /api/expenses` - Get all expenses
- `GET /api/expenses/category/:category` - Get expenses by category
- `PUT /api/expenses/update/:id` - Update expense
- `DELETE /api/expenses/delete/:id` - Delete expense
- `GET /api/expenses/summary/monthly` - Get monthly summary

### Income
- `POST /api/income/add` - Add income
- `GET /api/income` - Get all income
- `PUT /api/income/update/:id` - Update income
- `DELETE /api/income/delete/:id` - Delete income
- `GET /api/income/summary/total` - Get income summary

### Budget
- `POST /api/budget/set` - Set budget
- `GET /api/budget` - Get all budgets
- `GET /api/budget/month/:month` - Get budgets for specific month
- `GET /api/budget/progress/:month` - Get budget progress with spending
- `DELETE /api/budget/delete/:id` - Delete budget

### Transactions
- `GET /api/transactions` - Get all transactions (supports filtering)
- `GET /api/transactions/:id/:type` - Get specific transaction
- `GET /api/transactions/summary/overview` - Get financial overview

## Database Schema

### Users Table
- id (Primary Key)
- email (Unique)
- password (Hashed)
- full_name
- created_at
- updated_at

### Expenses Table
- id (Primary Key)
- user_id (Foreign Key)
- amount
- category
- description
- date
- created_at
- updated_at

### Income Table
- id (Primary Key)
- user_id (Foreign Key)
- amount
- source
- frequency
- date
- created_at
- updated_at

### Budgets Table
- id (Primary Key)
- user_id (Foreign Key)
- category
- amount
- month
- created_at
- updated_at

## Security Features

- User passwords are hashed using bcryptjs
- JWT tokens for authenticated API requests
- Token expiration (7 days)
- Secure CORS headers
- SQL injection prevention through parameterized queries
- User data isolation (users can only access their own data)

## Troubleshooting

### Cannot connect to MySQL
- Ensure MySQL is running
- Check DB_HOST, DB_USER, and DB_PASSWORD in .env file
- Verify the database exists and the schema is loaded

### Port 3001 already in use
- Change the PORT in .env file to an available port
- Update the API_URL in frontend/js/utils.js accordingly

### CORS Errors
- Make sure the frontend is accessing http://localhost:3001
- Check CORS is properly configured in server.js

### Login Issues
- Verify the user exists in the database
- Check that the password is correct
- Clear browser cache and localStorage

## Future Enhancements

- Recurring expense and income automation
- Advanced financial reports and visualizations
- Expense categories customization
- Data export (CSV, PDF)
- Multi-currency support
- Mobile app version
- Dark mode theme
- Budget notifications and alerts

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please check the code comments or review the API documentation in the respective route files.
