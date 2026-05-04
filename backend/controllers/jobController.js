const { v4: uuidv4 } = require('uuid');
const Job = require('../models/Job');
const jobService = require('../services/jobService');

const extractVideoId = (url) => {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[7].length === 11) ? match[7] : url;
};

const startJob = async (req, res, next) => {
  try {
    const { youtubeUrl, name } = req.body;
    if (!youtubeUrl || !name) {
      return res.status(400).json({ success: false, message: 'URL and Name are required' });
    }

    const videoId = extractVideoId(youtubeUrl);
    const jobId = uuidv4();

    const newJob = new Job({
      jobId,
      name,
      youtubeUrl,
      videoId,
      status: 'running'
    });

    await newJob.save();

    // Call Python Scraper
    await jobService.startPythonScraper({ jobId, videoId, name });

    res.status(201).json({ success: true, data: { jobId }, message: 'Job started' });
  } catch (error) {
    next(error);
  }
};

const stopJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    await jobService.stopPythonScraper(jobId);
    
    await Job.findOneAndUpdate(
      { jobId },
      { status: 'stopped', stoppedAt: new Date() }
    );

    res.status(200).json({ success: true, message: 'Job stopped' });
  } catch (error) {
    next(error);
  }
};

const getAllJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find().sort({ startedAt: -1 });
    res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findOne({ jobId: req.params.jobId });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.status(200).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const updateJobStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { status, stoppedAt, message } = req.body;
    
    const updateData = { status };
    if (stoppedAt) updateData.stoppedAt = stoppedAt;
    if (message) updateData.errorMessage = message;

    await Job.findOneAndUpdate({ jobId }, updateData);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

const downloadExcel = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const pythonUrl = `${process.env.PYTHON_API_URL}/api/scraper/export/${jobId}`;
    res.redirect(pythonUrl);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startJob,
  stopJob,
  getAllJobs,
  getJobById,
  updateJobStatus,
  downloadExcel
};
