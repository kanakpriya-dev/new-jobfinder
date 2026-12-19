// Author: Kanak

const express = require('express');
const router = express.Router();
const { getExternalJobs } = require('../controllers/externalApiController');

router.get('/', getExternalJobs);

module.exports = router;
