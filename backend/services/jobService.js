const axios = require('axios');

const pythonApi = axios.create({
  baseURL: process.env.PYTHON_API_URL || 'http://localhost:8001'
});

const startPythonScraper = async (jobData) => {
  try {
    const response = await pythonApi.post('/api/scraper/start', {
      job_id: jobData.jobId,
      video_id: jobData.videoId,
      name: jobData.name
    });
    return response.data;
  } catch (error) {
    throw new Error(`Python Scraper Error: ${error.response?.data?.error || error.message}`);
  }
};

const stopPythonScraper = async (jobId) => {
  try {
    const response = await pythonApi.post(`/api/scraper/stop/${jobId}`);
    return response.data;
  } catch (error) {
    throw new Error(`Python Scraper Error: ${error.response?.data?.error || error.message}`);
  }
};

module.exports = {
  startPythonScraper,
  stopPythonScraper
};
