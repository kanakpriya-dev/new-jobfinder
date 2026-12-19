// Author: Kanak

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { 
  submitApplication, 
  getMyApplications, 
  getEmployerApplications, 
  updateApplicationStatus,
  uploadResume
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

const uploadsDir = path.join(__dirname, '../uploads/resumes');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'resume-' + uniqueSuffix + '-' + cleanName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(extension)) {
      return cb(new Error('Only PDF, DOC, and DOCX resume files are allowed'));
    }
    cb(null, true);
  }
});

router.post('/upload-resume', upload.single('resume'), uploadResume);
router.post('/', protect, submitApplication);
router.get('/my', protect, getMyApplications);
router.get('/employer', protect, getEmployerApplications);
router.put('/:id', protect, updateApplicationStatus);

module.exports = router;
