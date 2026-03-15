// Toggle between login and register forms
function toggleForms() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  
  loginForm.classList.toggle('active');
  registerForm.classList.toggle('active');
  
  // Clear messages
  document.getElementById('message').textContent = '';
  document.getElementById('message').className = 'message';
}

// Handle Login
document.addEventListener('DOMContentLoaded', () => {
  // Set today's date for expense and income forms
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      try {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          showMessage('message', data.message || 'Login failed', 'error');
          return;
        }

        // Save token and user data
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          id: data.userId,
          email: data.email,
          fullName: data.fullName
        }));

        // Redirect to dashboard
        window.location.href = 'dashboard.html';
      } catch (error) {
        showMessage('message', 'An error occurred. Please try again.', 'error');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const fullName = document.getElementById('register-name').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;
      const confirmPassword = document.getElementById('register-confirm').value;

      if (password !== confirmPassword) {
        showMessage('message', 'Passwords do not match', 'error');
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ fullName, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          showMessage('message', data.message || 'Registration failed', 'error');
          return;
        }

        showMessage('message', 'Registration successful! Please login.', 'success');
        
        // Clear form
        registerForm.reset();
        
        // Switch to login form
        setTimeout(() => {
          toggleForms();
        }, 2000);
      } catch (error) {
        showMessage('message', 'An error occurred. Please try again.', 'error');
      }
    });
  }

  // Check if already logged in
  if (isAuthenticated()) {
    window.location.href = 'dashboard.html';
  }
});
