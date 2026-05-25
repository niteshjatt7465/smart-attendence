import api from './api';

export const getMonthlyReport = (params) => api.get('/reports/monthly', { params });

export const exportPDF = (params) =>
  api.get('/reports/export/pdf', { params, responseType: 'blob' });

export const exportExcel = (params) =>
  api.get('/reports/export/excel', { params, responseType: 'blob' });

export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};
