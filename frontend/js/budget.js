// Check authentication and initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setMonthToCurrent('budget-month');
  setMonthToCurrent('budget-filter-month');
  loadBudgetProgress();

  // Handle form submission
  document.getElementById('budgetForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await setBudget();
  });

  // Handle month filter change
  document.getElementById('budget-filter-month').addEventListener('change', loadBudgetProgress);
});

// Set budget
async function setBudget() {
  const category = document.getElementById('budget-category').value;
  const amountInput = document.getElementById('budget-amount').value;
  const amount = parseFloat(amountInput);
  const month = document.getElementById('budget-month').value;

  if (!category || !month || !amountInput) {
    showMessage('budget-message', 'Please fill all required fields', 'error');
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    showMessage('budget-message', 'Please enter a valid amount greater than 0', 'error');
    return;
  }

  try {
    const response = await apiRequest('/budget/set', 'POST', {
      category,
      amount: parseFloat(amount.toFixed(2)),
      month
    });

    console.log('Budget response:', response);
    showMessage('budget-message', 'Budget set successfully!', 'success');
    document.getElementById('budgetForm').reset();
    setMonthToCurrent('budget-month');
    loadBudgetProgress();
  } catch (error) {
    console.error('Budget error:', error);
    showMessage('budget-message', error.message || 'Failed to set budget', 'error');
  }
}

// Load and display budget progress
async function loadBudgetProgress() {
  const month = document.getElementById('budget-filter-month').value || getCurrentMonth();

  try {
    const budgets = await apiRequest(`/budget/progress/${month}`);
    displayBudgetProgress(budgets);
  } catch (error) {
    console.error('Error loading budget progress:', error);
  }
}

// Display budget progress with visual indicators
function displayBudgetProgress(budgets) {
  const container = document.getElementById('budget-progress');
  container.innerHTML = '';

  if (budgets.length === 0) {
    container.innerHTML = '<p style="grid-column: 1/-1;">No budgets set for this month.</p>';
    return;
  }

  budgets.forEach(budget => {
    const spent = budget.spent_amount || 0;
    const budgeted = budget.budgeted_amount;
    const percentage = Math.min(Math.round((spent / budgeted) * 100), 100);
    const remaining = Math.max(budgeted - spent, 0);
    
    let statusClass = '';
    let statusText = '';
    
    if (spent > budgeted) {
      statusClass = 'over-budget';
      statusText = `Over by ${formatCurrency(spent - budgeted)}`;
    } else if (percentage >= 80) {
      statusClass = 'warning';
      statusText = `${Math.round(percentage)}% - Getting close`;
    } else {
      statusClass = 'on-track';
      statusText = `${Math.round(percentage)}% - On track`;
    }

    const card = document.createElement('div');
    card.className = `budget-card ${statusClass}`;
    card.innerHTML = `
      <h3>${budget.category}</h3>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${percentage}%"></div>
      </div>
      <div class="budget-details">
        <div class="budget-detail-row">
          <span>Budget:</span>
          <span>${formatCurrency(budgeted)}</span>
        </div>
        <div class="budget-detail-row">
          <span>Spent:</span>
          <span>${formatCurrency(spent)}</span>
        </div>
        <div class="budget-detail-row">
          <span>Remaining:</span>
          <span>${formatCurrency(remaining)}</span>
        </div>
        <div class="budget-status">${statusText}</div>
      </div>
      <button class="btn btn-small btn-danger" onclick="deleteBudget('${budget.id || budget.category}')">Delete Budget</button>
    `;
    container.appendChild(card);
  });
}

// Delete budget
async function deleteBudget(categoryOrId) {
  if (!confirm('Are you sure you want to delete this budget?')) return;

  try {
    // Try deleting by ID first, then by category
    const id = categoryOrId;
    await apiRequest(`/budget/delete/${id}`, 'DELETE');
    showMessage('budget-message', 'Budget deleted successfully', 'success');
    loadBudgetProgress();
  } catch (error) {
    showMessage('budget-message', error.message, 'error');
  }
}
