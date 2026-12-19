const Application = require('../models/Application');

exports.submitApplication = async (req, res, next) => {
  try {
    const { jobId, coverLetter, applicantName, applicantEmail, resumeUrl, resumeFileName } = req.body;

    const applicantId = req.user ? req.user.id : null;
    const finalName = applicantName || (req.user ? req.user.name : 'Job Seeker');
    const finalEmail = applicantEmail || (req.user ? req.user.email : 'seeker@demo.com');

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required' });
    }

    let dbJobId = jobId;

    if (String(jobId).startsWith('ext_')) {
      const Job = require('../models/Job');
      const fetch = require('node-fetch');
      
      let existingJob = await Job.findOne({ externalId: jobId });
      
      if (!existingJob) {
        const remotiveId = String(jobId).replace('ext_', '');
        try {
          const response = await fetch('https://remotive.com/api/remote-jobs');
          const data = await response.json();
          const found = (data.jobs || []).find(j => String(j.id) === remotiveId);
          
          if (found) {
            existingJob = await Job.create({
              title: found.title,
              company: found.company_name,
              location: found.candidate_required_location || 'Remote',
              category: 'tech',
              type: 'Full-time',
              workplace: 'Remote',
              salary: found.salary || 'Salary not disclosed',
              skill: found.tags && found.tags.length > 0 ? found.tags[0] : 'Remote',
              description: found.description || 'Remote opportunity',
              requirements: ['Remote work capability'],
              isExternal: true,
              externalId: jobId
            });
          }
        } catch (err) {
          console.error(err.message);
        }
      }

      if (existingJob) {
        dbJobId = existingJob._id;
      } else {
        return res.status(400).json({ success: false, message: 'Could not resolve external remote job details to submit application.' });
      }
    }

    const application = await Application.create({
      job: dbJobId,
      applicant: applicantId,
      applicantName: finalName,
      applicantEmail: finalEmail,
      resumeUrl: resumeUrl || '',
      resumeFileName: resumeFileName || '',
      coverLetter,
      status: 'Submitted'
    });

    res.status(201).json({ success: true, data: application, message: 'Application submitted successfully!' });
  } catch (error) {
    next(error);
  }
};

exports.getMyApplications = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const applications = await Application.find({ applicant: userId }).populate('job');
    res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    next(error);
  }
};

exports.getEmployerApplications = async (req, res, next) => {
  try {
    const Job = require('../models/Job');
    const jobs = await Job.find({ $or: [{ postedBy: req.user.id }, { employerId: req.user.id }] });
    const jobIds = jobs.map(j => j._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job')
      .populate('applicant', '-password')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    next(error);
  }
};

exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    let application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const Job = require('../models/Job');
    const job = await Job.findById(application.job);
    
    if (!job) {
      return res.status(404).json({ success: false, message: 'Associated job not found' });
    }

    const isCreator = (job.postedBy && String(job.postedBy) === String(req.user.id)) ||
                      (job.employerId && String(job.employerId) === String(req.user.id));

    if (!isCreator) {
      return res.status(403).json({ success: false, message: 'Only the employer who created this job listing can shortlist or update candidate status.' });
    }

    application.status = status;
    await application.save();

    // Create Notification for the Job Seeker
    try {
      const Notification = require('../models/Notification');
      const jobTitle = job.title || 'Position';
      let title = 'Application Update';
      let message = `Your application for ${jobTitle} status was updated to ${status}.`;

      if (status === 'Shortlisted') {
        title = 'Application Shortlisted';
        message = `🎉 You have been shortlisted for ${jobTitle}.`;
      } else if (status === 'Rejected') {
        title = 'Application Update';
        message = `❌ Your application for ${jobTitle} has been rejected.`;
      } else if (status === 'Under Review') {
        title = 'Application Under Review';
        message = `🕐 Your application for ${jobTitle} is under review.`;
      } else if (status === 'Interview Scheduled') {
        title = 'Interview Scheduled';
        message = `📅 An interview has been scheduled for ${jobTitle}.`;
      } else if (status === 'Accepted') {
        title = 'Application Accepted';
        message = `🎯 Your application for ${jobTitle} has been accepted!`;
      }

      if (application.applicant) {
        await Notification.create({
          user: application.applicant,
          application: application._id,
          job: job._id,
          title,
          message,
          type: status,
          read: false
        });
      }
    } catch (notifErr) {
      console.error('Failed to create notification:', notifErr.message);
    }

    res.status(200).json({ success: true, data: application, message: 'Application status updated successfully!' });
  } catch (error) {
    next(error);
  }
};

exports.uploadResume = async (req, res, next) => {
  try {
    const fs = require('fs');
    const path = require('path');

    // Case 1: Multer parsed file
    if (req.file) {
      const fileUrl = `/uploads/resumes/${req.file.filename}`;
      const absoluteUrl = `${req.protocol}://${req.get('host')}${fileUrl}`;
      return res.status(200).json({
        success: true,
        url: fileUrl,
        absoluteUrl,
        fileName: req.file.originalname,
        message: 'Resume uploaded successfully'
      });
    }

    // Case 2: Base64 data provided in body
    const { fileData, fileName } = req.body;
    if (fileData) {
      const uploadsDir = path.join(__dirname, '../uploads/resumes');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      let base64Content = fileData;
      let ext = '.pdf';
      if (fileData.includes(';base64,')) {
        const parts = fileData.split(';base64,');
        const mime = parts[0].replace('data:', '');
        base64Content = parts[1];
        if (mime.includes('word') || mime.includes('doc')) {
          ext = mime.includes('docx') ? '.docx' : '.doc';
        } else if (mime.includes('png')) {
          ext = '.png';
        } else if (mime.includes('jpeg') || mime.includes('jpg')) {
          ext = '.jpg';
        }
      } else if (fileName) {
        const extMatch = path.extname(fileName);
        if (extMatch) ext = extMatch;
      }

      const safeName = 'resume-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
      const targetPath = path.join(uploadsDir, safeName);
      const buffer = Buffer.from(base64Content, 'base64');
      await fs.promises.writeFile(targetPath, buffer);

      const fileUrl = `/uploads/resumes/${safeName}`;
      const absoluteUrl = `${req.protocol}://${req.get('host')}${fileUrl}`;
      return res.status(200).json({
        success: true,
        url: fileUrl,
        absoluteUrl,
        fileName: fileName || safeName,
        message: 'Resume uploaded successfully'
      });
    }

    return res.status(400).json({ success: false, message: 'No file received' });
  } catch (error) {
    next(error);
  }
};
