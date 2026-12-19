// Author: Kanak

const Job = require('../models/Job');
const fetch = require('node-fetch');

// Helper to safely format Remotive jobs into our schema format
const formatExternalJobs = (jobs) => {
  return (jobs || []).map(job => {
    const rawCat = (job.category || '').toLowerCase();
    const rawTitle = (job.title || '').toLowerCase();
    let cat = 'other';
    if (rawCat.includes('dev') || rawCat.includes('software') || rawTitle.includes('developer') || rawTitle.includes('engineer')) cat = 'Technology';
    else if (rawCat.includes('design') || rawTitle.includes('design')) cat = 'Design';
    else if (rawCat.includes('finance') || rawTitle.includes('analyst') || rawTitle.includes('finance')) cat = 'Finance';
    else if (rawCat.includes('marketing') || rawTitle.includes('marketing') || rawTitle.includes('sales')) cat = 'Marketing';
    else if (rawCat.includes('health') || rawTitle.includes('health') || rawTitle.includes('medical') || rawTitle.includes('nurse')) cat = 'Healthcare';
    else if (rawCat.includes('edu') || rawTitle.includes('teach') || rawTitle.includes('tutor')) cat = 'Education';
    else if (rawTitle.includes('engineer')) cat = 'Engineering';

    return {
      _id: `ext_${job.id}`,
      title: job.title,
      company: job.company_name,
      location: job.candidate_required_location || 'Remote Worldwide',
      category: cat,
      type: job.job_type ? (job.job_type.toLowerCase() === 'full_time' ? 'Full-time' : 'Part-time') : 'Full-time',
      workplace: 'Remote',
      salary: job.salary || 'Salary not disclosed',
      skill: job.tags && job.tags.length > 0 ? job.tags[0] : 'Remote',
      badge: 'EXTERNAL',
      description: job.description ? job.description.replace(/<[^>]*>?/gm, '').substring(0, 500) + '...' : 'Remote opportunity',
      requirements: ['Remote work capability', 'Strong communication skills'],
      isExternal: true,
      companyWebsite: job.url,
      createdAt: job.publication_date || new Date().toISOString()
    };
  });
};

// @desc    Get all jobs (with query filters + live internet jobs from Remotive API)
// @route   GET /api/jobs
exports.getJobs = async (req, res, next) => {
  try {
    const { q, location, category } = req.query;
    const keyword = q;
    let query = {};

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } },
        { skill: { $regex: keyword, $options: 'i' } }
      ];
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (category && category !== 'all' && category !== 'All') {
      const catNorm = category.toLowerCase();
      if (catNorm === 'remote') {
        query.$or = [
          { isRemote: true },
          { workplace: { $regex: 'remote', $options: 'i' } },
          { location: { $regex: 'remote', $options: 'i' } },
          { category: { $regex: 'remote', $options: 'i' } }
        ];
      } else {
        const catMap = {
          'technology': ['tech', 'technology', 'software', 'it', 'developer'],
          'tech': ['tech', 'technology', 'software', 'it', 'developer'],
          'healthcare': ['healthcare', 'health', 'medical', 'nurse', 'doctor', 'clinical', 'pharma'],
          'finance': ['finance', 'financial', 'banking', 'accountant'],
          'design': ['design', 'ui', 'ux'],
          'engineering': ['engineering', 'engineer'],
          'education': ['education', 'teaching', 'teacher', 'tutor', 'school', 'academic'],
          'marketing': ['marketing', 'sales', 'growth', 'seo']
        };
        const searchTerms = catMap[catNorm] || [catNorm];
        const regexPattern = searchTerms.join('|');
        query.$or = [
          { category: { $regex: regexPattern, $options: 'i' } },
          { title: { $regex: regexPattern, $options: 'i' } }
        ];
      }
    }

    // Fetch only Database Jobs (posted by employers)
    let dbJobs = [];
    try {
      dbJobs = await Job.find(query).sort({ createdAt: -1 });
    } catch (e) {
      dbJobs = [];
    }

    res.status(200).json({
      success: true,
      count: dbJobs.length,
      data: dbJobs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID (handles both DB jobs and Live Remotive jobs)
// @route   GET /api/jobs/:id
exports.getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id.startsWith('ext_')) {
      const remotiveId = id.replace('ext_', '');
      try {
        const response = await fetch('https://remotive.com/api/remote-jobs');
        const data = await response.json();
        const found = (data.jobs || []).find(j => String(j.id) === remotiveId);
        if (found) {
          const formatted = {
            _id: `ext_${found.id}`,
            title: found.title,
            company: found.company_name,
            location: found.candidate_required_location || 'Remote Worldwide',
            category: found.category || 'tech',
            type: found.job_type || 'Full-time',
            workplace: 'Remote',
            salary: found.salary || 'Salary not disclosed',
            skill: found.tags ? found.tags[0] : 'Remote',
            badge: 'EXTERNAL',
            description: found.description || 'Remote opportunity',
            requirements: ['Remote work capability', 'Strong communication skills'],
            isExternal: true,
            companyWebsite: found.url
          };
          return res.status(200).json({ success: true, data: formatted });
        }
      } catch (err) {
        console.error('Failed to resolve external job detail:', err.message);
      }
    }

    // Database lookup
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.status(200).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new job posting
// @route   POST /api/jobs
exports.createJob = async (req, res, next) => {
  try {
    req.body.postedBy = req.user ? req.user.id : null;
    const job = await Job.create(req.body);
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// @desc    Get jobs posted by the logged-in employer
// @route   GET /api/jobs/my
exports.getEmployerJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear all jobs from database
// @route   DELETE /api/jobs/clear-all
exports.clearAllJobs = async (req, res, next) => {
  try {
    await Job.deleteMany({});
    res.status(200).json({ success: true, message: 'All jobs deleted successfully' });
  } catch (error) {
    next(error);
  }
};
