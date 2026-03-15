// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadDashboard();
});

// Load dashboard data
async function loadDashboard() {
  try {
    // Load summary
    const summary = await apiRequest('/transactions/summary/overview');
    
    document.getElementById('total-income').textContent = formatCurrency(summary.totalIncome);
    document.getElementById('total-expenses').textContent = formatCurrency(summary.totalExpenses);
    document.getElementById('balance').textContent = formatCurrency(summary.balance);
    document.getElementById('monthly-income').textContent = formatCurrency(summary.monthlyIncome);
    document.getElementById('monthly-expenses').textContent = formatCurrency(summary.monthlyExpenses);
    document.getElementById('monthly-balance').textContent = formatCurrency(summary.monthlyBalance);

    // Load recent transactions
    const transactions = await apiRequest('/transactions');
    displayRecentTransactions(transactions.slice(0, 10));

    // Load budget overview
    const currentMonth = getCurrentMonth();
    const budgetProgress = await apiRequest(`/budget/progress/${currentMonth}`);
    displayBudgetOverview(budgetProgress);
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

// Display recent transactions
function displayRecentTransactions(transactions) {
  const tbody = document.querySelector('#recent-transactions tbody');
  tbody.innerHTML = '';

  if (transactions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No transactions yet</td></tr>';
    return;
  }

  transactions.forEach(transaction => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${formatDate(transaction.date)}</td>
      <td><span class="badge ${transaction.type === 'income' ? 'income' : 'expense'}">${transaction.type}</span></td>
      <td>${transaction.category}</td>
      <td>${transaction.description || '-'}</td>
      <td class="${transaction.type === 'income' ? 'income-amount' : 'expense-amount'}">
        ${transaction.type === 'income' ? '+' : '-'} ${formatCurrency(transaction.amount)}
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Display budget overview
function displayBudgetOverview(budgets) {
  const container = document.getElementById('budget-overview');
  container.innerHTML = '';

  if (budgets.length === 0) {
    container.innerHTML = '<p>No budgets set for this month. <a href="budget.html">Set a budget</a></p>';
    return;
  }

  budgets.forEach(budget => {
    const percentage = Math.min(Math.round(budget.percentage_used || 0), 100);
    const statusClass = percentage > 100 ? 'over-budget' : percentage > 80 ? 'warning' : 'on-track';
    
    const card = document.createElement('div');
    card.className = `budget-card ${statusClass}`;
    card.innerHTML = `
      <h3>${budget.category}</h3>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${percentage}%"></div>
      </div>
      <div class="budget-info">
        <p>Spent: ${formatCurrency(budget.spent_amount || 0)} / ${formatCurrency(budget.budgeted_amount)}</p>
        <p>${percentage}% Used</p>
      </div>
    `;
    container.appendChild(card);
  });
}
