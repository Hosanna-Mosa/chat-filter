const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');

router.post('/save', resultController.saveResult);
router.get('/:jobId', resultController.getResults);

module.exports = router;
