// Author: Kanak

const API_BASE = 'http://localhost:5000/api';

export const fetchJobs = async (filters = {}) => {
  try {
    const query = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_BASE}/jobs?${query}`);
    return await res.json();
  } catch (err) {
    return { success: false, data: [] };
  }
};

export const fetchExternalJobs = async () => {
  try {
    const res = await fetch(`${API_BASE}/external-jobs`);
    return await res.json();
  } catch (err) {
    return { success: false, data: [] };
  }
};

export const postJob = async (jobData, token) => {
  try {
    const res = await fetch(`${API_BASE}/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(jobData)
    });
    return await res.json();
  } catch (err) {
    return { success: false, message: 'Server error' };
  }
};

export const submitApplication = async (applicationData) => {
  try {
    const res = await fetch(`${API_BASE}/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(applicationData)
    });
    return await res.json();
  } catch (err) {
    return { success: false, message: 'Submission failed' };
  }
};
