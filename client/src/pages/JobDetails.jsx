// Author: Kanak

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  MapPin, Clock, DollarSign, Building2, Bookmark, BookmarkCheck,
  ArrowLeft, CheckCircle, AlertCircle, Share2, Globe, Users,
  Briefcase, Calendar, Loader2, ExternalLink, Star
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, token } = useAuth();
  const [job, setJob] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [cvUploading, setCvUploading] = useState(false);
  const [cvError, setCvError] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/jobs/${id}`);
        const data = res.data?.data || res.data?.job || res.data;
        setJob(data);
        // fetch similar
        const simRes = await axios.get(`${API}/jobs?category=${data?.category || ''}&limit=3`);
        const similarData = simRes.data?.data || simRes.data?.jobs || (Array.isArray(simRes.data) ? simRes.data : []) || [];
        setSimilar(similarData.filter((j) => (j._id || j.id) !== id).slice(0, 3));
      } catch (err) {
        console.error(err);
        const localJobs = JSON.parse(localStorage.getItem('all_local_jobs') || '[]');
        const found = localJobs.find((j) => String(j._id || j.id) === String(id));
        setJob(found || MOCK_JOB);
        setSimilar([]);
      } finally {
        setLoading(false);
      }
    };
    window.scrollTo(0, 0);
    fetchJob();
  }, [id]);

  useEffect(() => {
    if (job) {
      const key = `saved_jobs_${user?.id || 'guest'}`;
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      const jobId = job._id || job.id;
      const isSaved = stored.some((j) => (typeof j === 'string' ? j === jobId : (j._id || j.id) === jobId));
      setSaved(isSaved);
    }
  }, [job, user]);

  const toggleSave = () => {
    if (!job) return;
    const key = `saved_jobs_${user?.id || 'guest'}`;
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    const jobId = job._id || job.id;
    const exists = stored.some((j) => (typeof j === 'string' ? j === jobId : (j._id || j.id) === jobId));

    let updated;
    if (exists) {
      updated = stored.filter((j) => (typeof j === 'string' ? j !== jobId : (j._id || j.id) !== jobId));
      setSaved(false);
    } else {
      updated = [job, ...stored];
      setSaved(true);
    }
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const handleCvChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setCvError('File size exceeds 20 MB limit. Please upload a smaller file.');
      return;
    }
    setCvError('');
    setCvUploading(true);
    setResumeFileName(file.name);

    try {
      // 1. Try uploading to backend upload endpoint
      const formData = new FormData();
      formData.append('resume', file);
      
      let uploadSuccess = false;
      try {
        const uploadRes = await axios.post(`${API}/applications/upload-resume`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        });
        if (uploadRes.data?.success && uploadRes.data?.url) {
          setResumeUrl(uploadRes.data.absoluteUrl || uploadRes.data.url);
          uploadSuccess = true;
        }
      } catch (backendErr) {
        console.warn('Backend upload fallback:', backendErr?.message);
      }

      // 2. Fallback to FileReader base64 Data URL if backend is offline or in client-only mode
      if (!uploadSuccess) {
        const base64Data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        setResumeUrl(base64Data);
      }
    } catch (err) {
      console.error('File reading error:', err);
      setCvError('Could not process this file. Please try again.');
    } finally {
      setCvUploading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    setApplying(true);
    setApplyError('');

    let newApp = {
      _id: 'app_' + Date.now(),
      id: 'app_' + Date.now(),
      job: job || { _id: id, title: 'Position', company: 'Company' },
      jobTitle: job?.title || 'Position',
      company: job?.company || 'Company',
      status: 'Submitted',
      coverLetter,
      resumeUrl: resumeUrl || '',
      resumeFileName: resumeFileName || 'Candidate_Resume.pdf',
      applicantName: user?.name || 'Job Seeker',
      applicantEmail: user?.email || 'seeker@demo.com',
      createdAt: new Date().toISOString(),
    };

    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await axios.post(`${API}/applications`, {
        jobId: id, 
        coverLetter,
        resumeUrl: resumeUrl || '',
        resumeFileName: resumeFileName || 'Candidate_Resume.pdf',
        applicantName: user?.name || 'Job Seeker',
        applicantEmail: user?.email || 'seeker@demo.com'
      }, config);

      if (response.data?.success && response.data?.data) {
        newApp = {
          ...newApp,
          ...response.data.data,
          id: response.data.data._id || newApp.id,
          job: response.data.data.job || newApp.job,
          jobTitle: job?.title || newApp.jobTitle,
          resumeUrl: response.data.data.resumeUrl || resumeUrl || '',
          resumeFileName: response.data.data.resumeFileName || resumeFileName || 'Candidate_Resume.pdf'
        };
      }
    } catch (e) {
      console.warn('Backend application submit notice:', e?.message);
    }

    const seekerKey = `my_applications_${user?.id || 'guest'}`;
    const existingSeekerApps = JSON.parse(localStorage.getItem(seekerKey) || '[]');
    localStorage.setItem(seekerKey, JSON.stringify([newApp, ...existingSeekerApps.filter(app =>
      (app._id || app.id) !== (newApp._id || newApp.id)
    )]));

    const rawEmp = job?.employerId || job?.postedBy || 'guest';
    const employerId = typeof rawEmp === 'object' ? (rawEmp._id || rawEmp.id || 'guest') : String(rawEmp);

    const empKey = `employer_received_apps_${employerId}`;
    const existingEmpApps = JSON.parse(localStorage.getItem(empKey) || '[]');
    localStorage.setItem(empKey, JSON.stringify([newApp, ...existingEmpApps.filter(app =>
      (app._id || app.id) !== (newApp._id || newApp.id)
    )]));

    if (employerId !== 'guest') {
      const guestKey = 'employer_received_apps_guest';
      const guestApps = JSON.parse(localStorage.getItem(guestKey) || '[]');
      localStorage.setItem(guestKey, JSON.stringify([newApp, ...guestApps.filter(app =>
        (app._id || app.id) !== (newApp._id || newApp.id)
      )]));
    }

    setApplied(true);
    setShowApplyModal(false);
    setApplying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-500">Loading job details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl font-bold text-slate-900 mb-2">Job Not Found</p>
            <Link to="/jobs" className="btn-primary inline-flex mt-4">← Back to Jobs</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const salaryText = job.salary
    ? `$${(job.salary.min / 1000).toFixed(0)}k – $${(job.salary.max / 1000).toFixed(0)}k / year`
    : 'Salary not disclosed';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — main content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Job Header Card */}
            <div className="card p-7">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center border border-slate-200 flex-shrink-0">
                  <Building2 className="w-8 h-8 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {job.isFeatured && <span className="badge-hot">Featured</span>}
                    {job.isUrgent && <span className="badge-urgent">Urgent</span>}
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize bg-blue-100 text-blue-700">
                      {(job.type || job.jobType || 'full-time').replace('-', ' ')}
                    </span>
                    {job.isRemote && <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Remote</span>}
                  </div>
                  <h1 className="text-2xl font-extrabold text-slate-900 leading-tight mb-1">{job.title}</h1>
                  <p className="text-slate-600 font-medium">{job.company}</p>
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
                {[
                  { icon: MapPin, label: 'Location', value: job.location || 'Not specified' },
                  { icon: DollarSign, label: 'Salary', value: salaryText },
                  { icon: Briefcase, label: 'Experience', value: job.experience || 'Not specified' },
                  { icon: Calendar, label: 'Deadline', value: job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : 'Open' },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div key={m.label} className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                        <Icon className="w-3.5 h-3.5" />
                        {m.label}
                      </div>
                      <p className="text-sm font-semibold text-slate-800">{m.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            {job.description && (
              <div className="card p-7">
                <h2 className="text-lg font-bold text-slate-900 mb-4">About the Role</h2>
                <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">{job.description}</p>
              </div>
            )}

            {/* Responsibilities */}
            {((Array.isArray(job.responsibilities) && job.responsibilities.length > 0) || (typeof job.responsibilities === 'string' && job.responsibilities.trim())) && (
              <div className="card p-7">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Responsibilities</h2>
                <div className="space-y-2.5">
                  {(Array.isArray(job.responsibilities) ? job.responsibilities : job.responsibilities.split('\n')).filter(Boolean).map((line, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                      {line.replace(/^[•\-*]\s*/, '')}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Requirements */}
            {((Array.isArray(job.requirements) && job.requirements.length > 0) || (typeof job.requirements === 'string' && job.requirements.trim())) && (
              <div className="card p-7">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Requirements</h2>
                <div className="space-y-2.5">
                  {(Array.isArray(job.requirements) ? job.requirements : job.requirements.split('\n')).filter(Boolean).map((line, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />
                      {line.replace(/^[•\-*]\s*/, '')}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {job.skills?.length > 0 && (
              <div className="card p-7">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, i) => (
                    <span key={i} className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-sm font-semibold rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Similar Jobs */}
            {similar.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-4">Similar Jobs</h2>
                <div className="space-y-4">
                  {similar.map((j) => (
                    <JobCard key={j._id || j.id} job={j} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — sticky sidebar */}
          <div className="space-y-5">
            {/* Apply card */}
            <div className="card p-6 sticky top-24">
              {applied ? (
                <div className="flex flex-col items-center gap-3 py-4 text-center">
                  <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-slate-900">Application Sent!</h3>
                  <p className="text-sm text-slate-500">We'll notify you of any updates. Good luck!</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900">Apply Now</h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleSave}
                        className={`p-2 rounded-lg transition-colors ${saved ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-500'}`}
                      >
                        {saved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                      </button>
                      <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
                        <Share2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-sm text-slate-600 mb-4 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-slate-400" />
                    {job.applicants || 0} people already applied
                  </div>

                  {applyError && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-4 text-xs text-red-600">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {applyError}
                    </div>
                  )}

                  {isAuthenticated ? (
                    <button
                      onClick={() => setShowApplyModal(true)}
                      className="btn-primary w-full justify-center py-3.5"
                    >
                      <Briefcase className="w-5 h-5" />
                      Apply for this Job
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <Link to="/login" className="btn-primary w-full justify-center py-3.5 block text-center">
                        Sign In to Apply
                      </Link>
                      <p className="text-center text-xs text-slate-400">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-blue-600 font-semibold">Register free</Link>
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Company info */}
            <div className="card p-6">
              <h3 className="font-bold text-slate-900 mb-4 text-sm">About the Company</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{job.company}</p>
                  {job.category && <p className="text-xs text-slate-500">{job.category}</p>}
                </div>
              </div>
              <div className="space-y-2.5 text-xs text-slate-500">
                {job.companyWebsite && (
                  <a href={job.companyWebsite} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-blue-600 transition-colors">
                    <Globe className="w-4 h-4" />
                    {job.companyWebsite}
                  </a>
                )}
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>4.5 / 5.0 Company Rating</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-slide-up">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Apply for {job.title}</h3>
              <p className="text-sm text-slate-500 mt-0.5">{job.company}</p>
            </div>
            <form onSubmit={handleApply} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Applying as</label>
                  <input
                    type="text"
                    value={user?.name || 'Guest'}
                    disabled
                    className="w-full px-4 py-2.5 bg-slate-100/80 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed font-medium outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Email Address</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-4 py-2.5 bg-slate-100/80 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed font-medium outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Upload Resume / CV <span className="text-blue-600 font-normal">(PDF, DOC, DOCX - Max 20 MB)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleCvChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
                {cvUploading && <p className="text-xs text-blue-600 mt-1">Uploading resume...</p>}
                {resumeUrl && <p className="text-xs text-emerald-600 mt-1 font-semibold">✓ Resume attached: {resumeFileName || 'CV file ready'}</p>}
                {cvError && <p className="text-xs text-red-600 mt-1 font-semibold">{cvError}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Cover Letter <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tell the employer why you're a great fit for this role..."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>
              {applyError && (
                <p className="text-sm text-red-600 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  {applyError}
                </p>
              )}
              <div className="flex gap-3">
                <button type="submit" disabled={applying} className="btn-primary flex-1 justify-center py-3 disabled:opacity-60">
                  {applying ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn-secondary px-4 py-3">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

const MOCK_JOB = null;

export default JobDetails;
