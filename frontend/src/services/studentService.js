import api from './api';

export const getStudents = () => api.get('/students');
export const getStudent = (id) => api.get(`/students/${id}`);
export const createStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);
export const registerFace = (id, data) => api.post(`/students/${id}/face`, data);
export const getFaceData = () => api.get('/students/face-data');
