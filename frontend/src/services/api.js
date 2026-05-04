import axios from 'axios';

// Centralized API Base Configuration
// In production, this can be changed to your actual backend URL
const BASE_URL = '/api';

const api = axios.create({
  baseURL: BASE_URL,
});

/**
 * Job Related API Calls
 */
export const jobApi = {
  // Get all scraping jobs
  getAllJobs: () => api.get('/jobs'),
  
  // Get details for a specific job
  getJobById: (jobId) => api.get(`/jobs/${jobId}`),
  
  // Start a new YouTube scraping job
  startJob: (data) => api.post('/jobs/start', data),
  
  // Stop a running job
  stopJob: (jobId) => api.post(`/jobs/stop/${jobId}`),
  
  // Helper to get the Excel export URL
  getExportUrl: (jobId) => `${BASE_URL}/jobs/${jobId}/export`
};

/**
 * Result Related API Calls
 */
export const resultApi = {
  // Get filtered messages for a specific job
  getResults: (jobId) => api.get(`/results/${jobId}`),
};

export default api;
