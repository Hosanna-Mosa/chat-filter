import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jobApi } from '../services/api';

const JobContext = createContext();

export const useJobs = () => useContext(JobContext);

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await jobApi.getAllJobs();
      setJobs(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch jobs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const startJob = async (youtubeUrl, name) => {
    try {
      const response = await jobApi.startJob({ youtubeUrl, name });
      await fetchJobs();
      return response.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to start job';
      throw new Error(msg);
    }
  };

  const stopJob = async (jobId) => {
    try {
      await jobApi.stopJob(jobId);
      await fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <JobContext.Provider value={{ jobs, loading, error, startJob, stopJob, refreshJobs: fetchJobs }}>
      {children}
    </JobContext.Provider>
  );
};
