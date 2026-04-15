let isLogin = true;

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('auth-form');
  const title = document.getElementById('auth-title');
  const submitBtn = document.getElementById('auth-submit-btn');
  const switchBtn = document.getElementById('auth-switch');
  const errorMsg = document.getElementById('error-msg');

  switchBtn.addEventListener('click', () => {
    isLogin = !isLogin;
    title.textContent = isLogin ? 'Welcome Back' : 'Create an Account';
    submitBtn.textContent = isLogin ? 'Login' : 'Sign Up';
    switchBtn.textContent = isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login';
    errorMsg.textContent = '';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorMsg.textContent = '';
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const endpoint = isLogin ? '/auth/login' : '/auth/register';

    try {
      // Small timeout to simulate work and prevent freezing
      submitBtn.disabled = true;
      submitBtn.textContent = 'Please wait...';
      const data = await fetchAPI(endpoint, {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'index.html';
    } catch (err) {
      errorMsg.textContent = err.message;
      submitBtn.disabled = false;
      submitBtn.textContent = isLogin ? 'Login' : 'Sign Up';
    }
  });
});
