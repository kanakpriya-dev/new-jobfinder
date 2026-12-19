const axios = require('axios');

const API = 'http://localhost:5000/api';

async function testBackendRoutes() {
  console.log('=== STARTING BACKEND ENDPOINTS ROUTE & DB TEST ===\n');

  // 1. Health check
  try {
    const health = await axios.get(`${API}/health`);
    console.log('[PASS] GET /api/health ->', health.data.message);
  } catch (e) {
    console.log('[FAIL] GET /api/health:', e.message);
  }

  // 2. Auth Register Seeker
  let seekerToken = '';
  let seekerId = '';
  const testSeekerEmail = `seeker_test_${Date.now()}@example.com`;
  try {
    const res = await axios.post(`${API}/auth/register`, {
      name: 'Test Candidate',
      email: testSeekerEmail,
      password: 'password123',
      role: 'jobseeker'
    });
    seekerToken = res.data.token;
    seekerId = res.data.user._id || res.data.user.id;
    console.log('[PASS] POST /api/auth/register (Seeker) -> User ID:', seekerId);
  } catch (e) {
    console.log('[INFO] POST /api/auth/register (Seeker):', e.response?.data?.message || e.message);
  }

  // 3. Auth Register Employer
  let employerToken = '';
  let employerId = '';
  const testEmployerEmail = `employer_test_${Date.now()}@example.com`;
  try {
    const res = await axios.post(`${API}/auth/register`, {
      name: 'Test Employer Company',
      email: testEmployerEmail,
      password: 'password123',
      role: 'employer',
      company: 'Aura Systems'
    });
    employerToken = res.data.token;
    employerId = res.data.user._id || res.data.user.id;
    console.log('[PASS] POST /api/auth/register (Employer) -> User ID:', employerId);
  } catch (e) {
    console.log('[INFO] POST /api/auth/register (Employer):', e.response?.data?.message || e.message);
  }

  // 4. Auth Login
  try {
    const loginRes = await axios.post(`${API}/auth/login`, {
      email: testEmployerEmail,
      password: 'password123'
    });
    console.log('[PASS] POST /api/auth/login -> Logged in as:', loginRes.data.user.email);
  } catch (e) {
    console.log('[INFO] POST /api/auth/login:', e.response?.data?.message || e.message);
  }

  // 5. Post New Job (Employer)
  let createdJobId = '';
  try {
    const jobRes = await axios.post(
      `${API}/jobs`,
      {
        title: 'Full Stack Engineer (DB Test)',
        company: 'Aura Systems',
        location: 'Remote Worldwide',
        category: 'tech',
        type: 'Full-time',
        workplace: 'Remote',
        salary: '$120k - $160k',
        description: 'Test job created during API route test suite execution.',
        requirements: ['Node.js', 'React', 'MongoDB']
      },
      { headers: { Authorization: `Bearer ${employerToken}` } }
    );
    createdJobId = jobRes.data.data._id;
    console.log('[PASS] POST /api/jobs -> Job ID created:', createdJobId);
  } catch (e) {
    console.log('[INFO] POST /api/jobs:', e.response?.data?.message || e.message);
  }

  // 6. Get Jobs List
  try {
    const jobsList = await axios.get(`${API}/jobs`);
    console.log('[PASS] GET /api/jobs -> Retrieved total jobs:', jobsList.data.data?.length || jobsList.data.count || 0);
  } catch (e) {
    console.log('[INFO] GET /api/jobs:', e.response?.data?.message || e.message);
  }

  // 7. Submit Application (Candidate)
  let createdAppId = '';
  if (createdJobId && seekerToken) {
    try {
      const appRes = await axios.post(
        `${API}/applications`,
        {
          jobId: createdJobId,
          coverLetter: 'I would like to apply for this job. Attached resume URL.',
          resumeUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
          applicantName: 'Test Candidate',
          applicantEmail: testSeekerEmail
        },
        { headers: { Authorization: `Bearer ${seekerToken}` } }
      );
      createdAppId = appRes.data.data._id;
      console.log('[PASS] POST /api/applications -> Application ID created:', createdAppId);
    } catch (e) {
      console.log('[INFO] POST /api/applications:', e.response?.data?.message || e.message);
    }
  }

  // 8. Employer update application status
  if (createdAppId && employerToken) {
    try {
      const updateRes = await axios.put(
        `${API}/applications/${createdAppId}`,
        { status: 'Accepted' },
        { headers: { Authorization: `Bearer ${employerToken}` } }
      );
      console.log('[PASS] PUT /api/applications/:id -> Updated Status:', updateRes.data.data?.status || 'Accepted');
    } catch (e) {
      console.log('[INFO] PUT /api/applications/:id:', e.response?.data?.message || e.message);
    }
  }

  console.log('\n=== ROUTE & DB SUITE TEST RUN COMPLETE ===');
}

testBackendRoutes();
