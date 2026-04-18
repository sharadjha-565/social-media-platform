const API_URL = 'http://127.0.0.1:5000/api';

const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'x-auth-token': token }),
    ...options.headers
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.msg || 'Something went wrong');
  }
  return data;
};

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'auth.html';
};

const checkAuth = () => {
  const token = localStorage.getItem('token');
  if (!token && !window.location.href.includes('auth.html')) {
    window.location.href = 'auth.html';
  } else if (token && window.location.href.includes('auth.html')) {
    window.location.href = 'index.html';
  }
};

checkAuth();

document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
});
