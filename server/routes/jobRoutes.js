// Author: Kanak

const express = require('express');
const router = express.Router();
const { getJobs, getJobById, createJob, getEmployerJobs, clearAllJobs } = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getJobs)
  .post(protect, authorize('employer', 'admin'), createJob);

router.delete('/clear-all', clearAllJobs);
router.get('/my', protect, getEmployerJobs);

router.route('/:id')
  .get(getJobById);

module.exports = router;
