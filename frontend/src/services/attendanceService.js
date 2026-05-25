import api from './api';

export const markAttendance = (data) => api.post('/attendance', data);
export const getAttendance = (params) => api.get('/attendance', { params });
export const getDailyReport = (params) => api.get('/attendance/daily', { params });
export const deleteAttendance = (id) => api.delete(`/attendance/${id}`);
