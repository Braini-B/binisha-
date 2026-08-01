const API_BASE = '/api';

export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('v360_token') || sessionStorage.getItem('v360_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
};

export const authAPI = {
  login: (credentials) => apiCall('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  registerVolunteer: (volunteerData) =>
    apiCall('/auth/register/volunteer', { method: 'POST', body: JSON.stringify(volunteerData) }),
  registerOrganization: (orgData) =>
    apiCall('/auth/register/organization', { method: 'POST', body: JSON.stringify(orgData) }),
  getMe: () => apiCall('/auth/me', { method: 'GET' }),
};
