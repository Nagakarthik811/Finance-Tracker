let allIncome = [];

// Check authentication and initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setDateToToday('income-date');
  loadIncome();

  // Handle form submission
  document.getElementById('incomeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await addIncome();
  });

  // Handle search
  document.getElementById('search-income').addEventListener('input', filterIncome);
});

// Add income
async function addIncome() {
  const amount = parseFloat(document.getElementById('income-amount').value);
  const source = document.getElementById('income-source').value;
  const frequency = document.getElementById('income-frequency').value;
  const date = document.getElementById('income-date').value;

  if (!source || !frequency) {
    showMessage('income-message', 'Please fill all required fields', 'error');
    return;
  }

  try {
    await apiRequest('/income/add', 'POST', {
      amount,
      source,
      frequency,
      date
    });

    showMessage('income-message', 'Income added successfully', 'success');
    document.getElementById('incomeForm').reset();
    setDateToToday('income-date');
    loadIncome();
  } catch (error) {
    showMessage('income-message', error.message, 'error');
  }
}

// Load all income
async function loadIncome() {
  try {
    allIncome = await apiRequest('/income');
    displayIncome(allIncome);
  } catch (error) {
    console.error('Error loading income:', error);
  }
}

// Display income in table
function displayIncome(income) {
  const tbody = document.querySelector('#income-table tbody');
  tbody.innerHTML = '';

  if (income.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No income records yet</td></tr>';
    return;
  }

  income.forEach(record => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${formatDate(record.date)}</td>
      <td>${record.source}</td>
      <td>${record.frequency}</td>
      <td>${formatCurrency(record.amount)}</td>
      <td>
        <button class="btn btn-small" onclick="editIncome(${record.id})">Edit</button>
        <button class="btn btn-small btn-danger" onclick="deleteIncome(${record.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Filter income
function filterIncome() {
  const searchTerm = document.getElementById('search-income').value.toLowerCase();

  const filtered = allIncome.filter(income => {
    return income.source.toLowerCase().includes(searchTerm) || 
           income.frequency.toLowerCase().includes(searchTerm);
  });

  displayIncome(filtered);
}

// Edit income
async function editIncome(id) {
  const income = allIncome.find(i => i.id === id);
  if (!income) return;

  const newAmount = prompt('Enter new amount:', income.amount);
  if (newAmount === null) return;

  try {
    await apiRequest(`/income/update/${id}`, 'PUT', {
      amount: parseFloat(newAmount),
      source: income.source,
      frequency: income.frequency,
      date: income.date
    });

    showMessage('income-message', 'Income updated successfully', 'success');
    loadIncome();
  } catch (error) {
    showMessage('income-message', error.message, 'error');
  }
}

// Delete income
async function deleteIncome(id) {
  if (!confirm('Are you sure you want to delete this income record?')) return;

  try {
    await apiRequest(`/income/delete/${id}`, 'DELETE');
    showMessage('income-message', 'Income deleted successfully', 'success');
    loadIncome();
  } catch (error) {
    showMessage('income-message', error.message, 'error');
  }
}
