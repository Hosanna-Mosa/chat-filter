const resultService = require('../services/resultService');

const saveResult = async (req, res, next) => {
  try {
    const result = await resultService.saveResult(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getResults = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const results = await resultService.getResultsByJobId(jobId);
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveResult,
  getResults
};
