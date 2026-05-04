const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');

router.post('/start', jobController.startJob);
router.post('/stop/:jobId', jobController.stopJob);
router.get('/', jobController.getAllJobs);
router.get('/:jobId', jobController.getJobById);
router.patch('/:jobId', jobController.updateJobStatus);
router.get('/:jobId/export', jobController.downloadExcel);

module.exports = router;
