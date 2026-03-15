let allExpenses = [];

// Check authentication and initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setDateToToday('expense-date');
  loadExpenses();

  // Handle form submission
  document.getElementById('expenseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await addExpense();
  });

  // Handle search and filter
  document.getElementById('search-expense').addEventListener('input', filterExpenses);
  document.getElementById('filter-category').addEventListener('change', filterExpenses);
});

// Add expense
async function addExpense() {
  const amount = parseFloat(document.getElementById('expense-amount').value);
  const category = document.getElementById('expense-category').value;
  const date = document.getElementById('expense-date').value;
  const description = document.getElementById('expense-description').value;

  if (!category) {
    showMessage('expense-message', 'Please select a category', 'error');
    return;
  }

  try {
    await apiRequest('/expenses/add', 'POST', {
      amount,
      category,
      date,
      description
    });

    showMessage('expense-message', 'Expense added successfully', 'success');
    document.getElementById('expenseForm').reset();
    setDateToToday('expense-date');
    loadExpenses();
  } catch (error) {
    showMessage('expense-message', error.message, 'error');
  }
}

// Load all expenses
async function loadExpenses() {
  try {
    allExpenses = await apiRequest('/expenses');
    displayExpenses(allExpenses);
  } catch (error) {
    console.error('Error loading expenses:', error);
  }
}

// Display expenses in table
function displayExpenses(expenses) {
  const tbody = document.querySelector('#expenses-table tbody');
  tbody.innerHTML = '';

  if (expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No expenses yet</td></tr>';
    return;
  }

  expenses.forEach(expense => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${formatDate(expense.date)}</td>
      <td>${expense.category}</td>
      <td>${expense.description || '-'}</td>
      <td>${formatCurrency(expense.amount)}</td>
      <td>
        <button class="btn btn-small" onclick="editExpense(${expense.id})">Edit</button>
        <button class="btn btn-small btn-danger" onclick="deleteExpense(${expense.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Filter expenses
function filterExpenses() {
  const searchTerm = document.getElementById('search-expense').value.toLowerCase();
  const category = document.getElementById('filter-category').value;

  const filtered = allExpenses.filter(expense => {
    const matchesSearch = !searchTerm || 
      expense.description.toLowerCase().includes(searchTerm) || 
      expense.category.toLowerCase().includes(searchTerm);
    const matchesCategory = !category || expense.category === category;
    return matchesSearch && matchesCategory;
  });

  displayExpenses(filtered);
}

// Edit expense
async function editExpense(id) {
  const expense = allExpenses.find(e => e.id === id);
  if (!expense) return;

  const newAmount = prompt('Enter new amount:', expense.amount);
  if (newAmount === null) return;

  const newDescription = prompt('Enter new description:', expense.description);
  if (newDescription === null) return;

  try {
    await apiRequest(`/expenses/update/${id}`, 'PUT', {
      amount: parseFloat(newAmount),
      category: expense.category,
      description: newDescription,
      date: expense.date
    });

    showMessage('expense-message', 'Expense updated successfully', 'success');
    loadExpenses();
  } catch (error) {
    showMessage('expense-message', error.message, 'error');
  }
}

// Delete expense
async function deleteExpense(id) {
  if (!confirm('Are you sure you want to delete this expense?')) return;

  try {
    await apiRequest(`/expenses/delete/${id}`, 'DELETE');
    showMessage('expense-message', 'Expense deleted successfully', 'success');
    loadExpenses();
  } catch (error) {
    showMessage('expense-message', error.message, 'error');
  }
}
