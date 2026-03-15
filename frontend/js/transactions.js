let allTransactions = [];

// Check authentication and initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadTransactions();
  setDateFilters();

  // Handle search and filters - add event listeners for all filters
  document.getElementById('search-transactions').addEventListener('input', filterTransactions);
  document.getElementById('filter-type').addEventListener('change', filterTransactions);
  document.getElementById('filter-category').addEventListener('change', filterTransactions);
  document.getElementById('filter-start-date').addEventListener('change', filterTransactions);
  document.getElementById('filter-end-date').addEventListener('change', filterTransactions);
});

// Load all transactions
async function loadTransactions() {
  try {
    allTransactions = await apiRequest('/transactions');
    displayTransactions(allTransactions);
    populateCategoryFilter();
  } catch (error) {
    console.error('Error loading transactions:', error);
  }
}

// Populate category filter dropdown dynamically
function populateCategoryFilter() {
  const categorySelect = document.getElementById('filter-category');
  const existingOptions = Array.from(categorySelect.options).slice(1); // Keep "All Categories"
  
  // Get unique categories from transactions
  const categories = new Set();
  allTransactions.forEach(transaction => {
    if (transaction.category) categories.add(transaction.category);
    if (transaction.source) categories.add(transaction.source);
  });

  // Remove options that are no longer in the transactions
  existingOptions.forEach(option => {
    if (!categories.has(option.value)) {
      option.remove();
    }
  });

  // Add new categories
  categories.forEach(category => {
    const exists = Array.from(categorySelect.options).some(opt => opt.value === category);
    if (!exists) {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      categorySelect.appendChild(option);
    }
  });

  categorySelect.sort((a, b) => {
    if (a.value === '') return -1;
    if (b.value === '') return 1;
    return a.textContent.localeCompare(b.textContent);
  });
}

// Display transactions in table
function displayTransactions(transactions) {
  const tbody = document.querySelector('#all-transactions tbody');
  tbody.innerHTML = '';

  if (transactions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No transactions yet</td></tr>';
    return;
  }

  transactions.forEach(transaction => {
    const row = document.createElement('tr');
    const amountClass = transaction.type === 'income' ? 'income-amount' : 'expense-amount';
    const amountSign = transaction.type === 'income' ? '+' : '-';
    
    row.innerHTML = `
      <td>${formatDate(transaction.date)}</td>
      <td><span class="badge ${transaction.type === 'income' ? 'income' : 'expense'}">${transaction.type}</span></td>
      <td>${transaction.category || transaction.source || '-'}</td>
      <td>${transaction.description || '-'}</td>
      <td class="${amountClass}">${amountSign} ${formatCurrency(transaction.amount)}</td>
    `;
    tbody.appendChild(row);
  });
}

// Filter transactions
function filterTransactions() {
  const searchTerm = document.getElementById('search-transactions').value.toLowerCase();
  const type = document.getElementById('filter-type').value;
  const category = document.getElementById('filter-category').value;
  const startDate = document.getElementById('filter-start-date').value;
  const endDate = document.getElementById('filter-end-date').value;

  const filtered = allTransactions.filter(transaction => {
    const matchesSearch = !searchTerm || 
      (transaction.description && transaction.description.toLowerCase().includes(searchTerm)) ||
      (transaction.category && transaction.category.toLowerCase().includes(searchTerm)) ||
      (transaction.source && transaction.source.toLowerCase().includes(searchTerm));
    
    const matchesType = !type || transaction.type === type;
    
    const matchesCategory = !category || 
      (transaction.category && transaction.category === category) ||
      (transaction.source && transaction.source === category);
    
    // Compare dates as strings (YYYY-MM-DD format)
    const transactionDateStr = transaction.date.split('T')[0]; // Get only YYYY-MM-DD
    const matchesStartDate = !startDate || transactionDateStr >= startDate;
    const matchesEndDate = !endDate || transactionDateStr <= endDate;

    return matchesSearch && matchesType && matchesCategory && matchesStartDate && matchesEndDate;
  });

  displayTransactions(filtered);
}

// Apply filters button
function applyFilters() {
  filterTransactions();
}

// Set default date range (clear by default so user sees all transactions)
function setDateFilters() {
  // Don't set any default dates so users can see all transactions
  // Users can manually set date range if needed
  document.getElementById('filter-start-date').value = '';
  document.getElementById('filter-end-date').value = '';
}
