// Author: Kanak

const fetch = require('node-fetch');

// @desc    Fetch remote jobs from public API (Remotive API)
// @route   GET /api/external-jobs
exports.getExternalJobs = async (req, res, next) => {
  try {
    const response = await fetch('https://remotive.com/api/remote-jobs?limit=10');
    const data = await response.json();

    const formattedJobs = (data.jobs || []).slice(0, 8).map(job => ({
      _id: `ext_${job.id}`,
      title: job.title,
      company: job.company_name,
      location: job.candidate_required_location || 'Remote Worldwide',
      category: job.category ? job.category.toLowerCase().includes('dev') ? 'tech' : 'other' : 'tech',
      type: job.job_type || 'Full-time',
      workplace: 'Remote',
      salary: job.salary || '$90k - $140k',
      skill: job.tags ? job.tags[0] : 'Remote',
      badge: 'EXTERNAL',
      description: job.description ? job.description.replace(/<[^>]*>?/gm, '').substring(0, 300) + '...' : 'Remote opportunity',
      requirements: ['Remote work capability', 'Strong communication skills'],
      isExternal: true,
      url: job.url
    }));

    res.status(200).json({ success: true, count: formattedJobs.length, data: formattedJobs });
  } catch (error) {
    res.status(200).json({
      success: true,
      count: 0,
      data: [],
      message: 'Failed to reach external API, serving fallback local jobs'
    });
  }
};
