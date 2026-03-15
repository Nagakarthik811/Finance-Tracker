const API_URL = 'http://localhost:3001/api';

// Get token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

// Get user data from localStorage
function getUserData() {
  return JSON.parse(localStorage.getItem('user') || '{}');
}

// Check if user is authenticated
function isAuthenticated() {
  return !!getToken();
}

// Redirect to login if not authenticated
function checkAuth() {
  if (!isAuthenticated()) {
    window.location.href = 'index.html';
  } else {
    displayUserName();
  }
}

// Display user name in navbar
function displayUserName() {
  const user = getUserData();
  const userNameElement = document.getElementById('user-name');
  if (userNameElement && user.fullName) {
    userNameElement.textContent = `Hello, ${user.fullName}`;
  }
}

// Logout function
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

// Make API request
async function apiRequest(endpoint, method = 'GET', data = null) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  };

  const options = {
    method,
    headers
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'An error occurred');
    }

    return result;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Format date
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Get current month in YYYY-MM format
function getCurrentMonth() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// Show message
function showMessage(elementId, message, type = 'success') {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.className = `message ${type === 'error' ? 'error' : 'success'}`;
    element.style.display = 'block';
    setTimeout(() => {
      element.style.display = 'none';
    }, 5000);
  }
}

// Set date input to today
function setDateToToday(elementId) {
  const dateInput = document.getElementById(elementId);
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
  }
}

// Set month input to current month
function setMonthToCurrent(elementId) {
  const monthInput = document.getElementById(elementId);
  if (monthInput) {
    monthInput.value = getCurrentMonth();
  }
}
