import api from './api';

export const login = (email, password, role) =>
  api.post('/auth/login', { email, password, role });

export const getMe = () => api.get('/auth/me');
