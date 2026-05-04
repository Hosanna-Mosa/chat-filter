const ChatResult = require('../models/ChatResult');
const Job = require('../models/Job');

const saveResult = async (resultData) => {
  const newResult = new ChatResult(resultData);
  await newResult.save();

  // Increment totalFiltered in Job
  await Job.findOneAndUpdate(
    { jobId: resultData.jobId },
    { $inc: { totalFiltered: 1 } }
  );

  return newResult;
};

const getResultsByJobId = async (jobId) => {
  return await ChatResult.find({ jobId }).sort({ timestamp: -1 }).limit(100);
};

module.exports = {
  saveResult,
  getResultsByJobId
};
