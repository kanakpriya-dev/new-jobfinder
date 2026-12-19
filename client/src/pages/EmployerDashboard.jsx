// Author: Kanak

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import {
  Briefcase, FileText, Bookmark, Clock, CheckCircle,
  XCircle, AlertCircle, Building2, MapPin, ArrowRight,
  PlusCircle, BarChart3, Users, Eye, Check, X, Mail, Star,
  Download, ExternalLink
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const STATUS_STYLES = {
  'Submitted': { label: 'Submitted', cls: 'bg-slate-100 text-slate-700', icon: Clock },
  'Under Review': { label: 'Under Review', cls: 'bg-blue-100 text-blue-700', icon: Eye },
  'Shortlisted': { label: 'Shortlisted', cls: 'bg-amber-100 text-amber-800 border border-amber-300', icon: Star },
  'Interview Scheduled': { label: 'Interview Scheduled', cls: 'bg-violet-100 text-violet-700', icon: Users },
  'Accepted': { label: 'Accepted', cls: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  'Rejected': { label: 'Rejected', cls: 'bg-red-100 text-red-700', icon: XCircle },
};

const EmployerDashboard = () => {
  const { user, token } = useAuth();
  const [postedJobs, setPostedJobs] = useState([]);
  const [receivedApps, setReceivedApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' or 'applicants'
  const [error, setError] = useState('');

  // Resume preview modal state
  const [resumeModal, setResumeModal] = useState({
    isOpen: false,
    url: '',
    fileName: '',
    applicantName: '',
    applicantEmail: '',
    jobTitle: ''
  });

  const getSafeResumeUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
      return url;
    }
    if (url.startsWith('/uploads')) {
      const backendBase = API.replace(/\/api\/?$/, '');
      return `${backendBase}${url}`;
    }
    return url;
  };

  const createBlobUrlFromBase64 = (base64String) => {
    try {
      const parts = base64String.split(',');
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
      const bstr = atob(parts[1] || parts[0]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });
      return URL.createObjectURL(blob);
    } catch (e) {
      console.error('Error creating blob url:', e);
      return null;
    }
  };

  const handleOpenResume = (app) => {
    const rawUrl = app.resumeUrl;
    if (!rawUrl || rawUrl === 'https://example.com/resume.pdf') {
      alert('The candidate has not attached a custom CV file.');
      return;
    }

    let finalUrl = rawUrl;
    if (rawUrl.startsWith('data:')) {
      const blobUrl = createBlobUrlFromBase64(rawUrl);
      if (blobUrl) {
        finalUrl = blobUrl;
      }
    } else {
      finalUrl = getSafeResumeUrl(rawUrl);
    }

    setResumeModal({
      isOpen: true,
      url: finalUrl,
      fileName: app.resumeFileName || `${(app.applicantName || 'Applicant').replace(/\s+/g, '_')}_Resume.pdf`,
      applicantName: app.applicantName || 'Applicant',
      applicantEmail: app.applicantEmail || '',
      jobTitle: app.job?.title || app.jobTitle || 'Position'
    });
  };

  const handleDownloadResume = (app) => {
    const rawUrl = app.resumeUrl;
    if (!rawUrl || rawUrl === 'https://example.com/resume.pdf') {
      alert('The candidate has not attached a custom CV file.');
      return;
    }

    let downloadUrl = rawUrl;
    if (rawUrl.startsWith('data:')) {
      const blobUrl = createBlobUrlFromBase64(rawUrl);
      if (blobUrl) downloadUrl = blobUrl;
    } else {
      downloadUrl = getSafeResumeUrl(rawUrl);
    }

    const fileName = app.resumeFileName || `${(app.applicantName || 'Applicant').replace(/\s+/g, '_')}_Resume.pdf`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const fetchEmployerData = async () => {
      setLoading(true);
      setError('');

      const key = `posted_jobs_${user?.id || 'guest'}`;
      const localPosted = JSON.parse(localStorage.getItem(key) || '[]');
      
      const empKey = `employer_received_apps_${user?.id || 'guest'}`;
      const rawLocalApps = JSON.parse(localStorage.getItem(empKey) || '[]');
      const guestKey = 'employer_received_apps_guest';
      const rawGuestApps = user?.id !== 'guest' ? JSON.parse(localStorage.getItem(guestKey) || '[]') : [];
      const combinedLocalRaw = [...rawLocalApps, ...rawGuestApps];

      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [jobsRes, appsRes] = await Promise.all([
          axios.get(`${API}/jobs/my`, config),
          axios.get(`${API}/applications/employer`, config)
        ]);
        const apiJobs = jobsRes.data?.data || jobsRes.data?.jobs || [];
        const apiApps = appsRes.data?.data || appsRes.data?.applications || [];

        // Deduplicate jobs by ID
        const jobsMap = new Map();
        [...localPosted, ...apiJobs, ...MOCK_POSTED_JOBS].forEach(j => {
          const id = j._id || j.id;
          if (id && !jobsMap.has(id)) jobsMap.set(id, j);
        });

        // Filter local apps that match known posted jobs or were sent directly
        const postedJobIds = new Set(Array.from(jobsMap.keys()).map(String));
        const validLocalApps = combinedLocalRaw.filter(a => {
          const targetJobId = String(a.job?._id || a.job?.id || a.job);
          return postedJobIds.has(targetJobId) || !a.job;
        });

        // Deduplicate apps by ID, prioritizing non-empty resumeUrl
        const appsMap = new Map();
        [...validLocalApps, ...apiApps, ...MOCK_RECEIVED_APPS].forEach(a => {
          const id = a._id || a.id;
          if (id) {
            if (!appsMap.has(id)) {
              appsMap.set(id, a);
            } else {
              const existing = appsMap.get(id);
              appsMap.set(id, {
                ...existing,
                ...a,
                resumeUrl: a.resumeUrl || existing.resumeUrl,
                resumeFileName: a.resumeFileName || existing.resumeFileName
              });
            }
          }
        });

        setPostedJobs(Array.from(jobsMap.values()));
        setReceivedApps(Array.from(appsMap.values()));
      } catch (err) {
        if (err?.code !== 'ERR_NETWORK') {
          setError('Failed to retrieve dashboard records.');
        }

        const jobsMap = new Map();
        [...localPosted, ...MOCK_POSTED_JOBS].forEach(j => {
          const id = j._id || j.id;
          if (id && !jobsMap.has(id)) jobsMap.set(id, j);
        });

        const postedJobIds = new Set(Array.from(jobsMap.keys()).map(String));
        const validLocalApps = combinedLocalRaw.filter(a => {
          const targetJobId = String(a.job?._id || a.job?.id || a.job);
          return postedJobIds.has(targetJobId) || !a.job;
        });

        const appsMap = new Map();
        [...validLocalApps, ...MOCK_RECEIVED_APPS].forEach(a => {
          const id = a._id || a.id;
          if (id) {
            if (!appsMap.has(id)) {
              appsMap.set(id, a);
            } else {
              const existing = appsMap.get(id);
              appsMap.set(id, {
                ...existing,
                ...a,
                resumeUrl: a.resumeUrl || existing.resumeUrl,
                resumeFileName: a.resumeFileName || existing.resumeFileName
              });
            }
          }
        });

        setPostedJobs(Array.from(jobsMap.values()));
        setReceivedApps(Array.from(appsMap.values()));
      } finally {
        setLoading(false);
      }
    };
    if (user && token) {
      fetchEmployerData();
    }
  }, [user, token]);

  const handleStatusUpdate = async (appId, newStatus) => {
    const targetApp = receivedApps.find((app) => (app._id || app.id) === appId);
    const jobTitle = targetApp?.job?.title || targetApp?.jobTitle || 'Position';

    setReceivedApps((prev) =>
      prev.map((app) => ((app._id || app.id) === appId ? { ...app, status: newStatus } : app))
    );

    // Update local storage for employer received apps
    const empKey = `employer_received_apps_${user?.id || 'guest'}`;
    const localEmpApps = JSON.parse(localStorage.getItem(empKey) || '[]');
    const updatedEmpApps = localEmpApps.map((app) =>
      (app._id || app.id) === appId ? { ...app, status: newStatus } : app
    );
    localStorage.setItem(empKey, JSON.stringify(updatedEmpApps));

    // Update candidate's saved applications as well
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith('my_applications_')) {
        try {
          const list = JSON.parse(localStorage.getItem(k) || '[]');
          const updatedList = list.map((app) =>
            (app._id || app.id) === appId ? { ...app, status: newStatus } : app
          );
          localStorage.setItem(k, JSON.stringify(updatedList));
        } catch (e) {}
      }
    });

    // Create Notification object for real-time notification system
    let notifTitle = 'Application Update';
    let notifMessage = `Your application for ${jobTitle} status was updated to ${newStatus}.`;

    if (newStatus === 'Shortlisted') {
      notifTitle = 'Application Shortlisted';
      notifMessage = `🎉 You have been shortlisted for ${jobTitle}.`;
    } else if (newStatus === 'Rejected') {
      notifTitle = 'Application Update';
      notifMessage = `❌ Your application for ${jobTitle} has been rejected.`;
    } else if (newStatus === 'Under Review') {
      notifTitle = 'Application Under Review';
      notifMessage = `🕐 Your application for ${jobTitle} is under review.`;
    } else if (newStatus === 'Interview Scheduled') {
      notifTitle = 'Interview Scheduled';
      notifMessage = `📅 An interview has been scheduled for ${jobTitle}.`;
    } else if (newStatus === 'Accepted') {
      notifTitle = 'Application Accepted';
      notifMessage = `🎯 Your application for ${jobTitle} has been accepted!`;
    }

    const newNotif = {
      _id: 'notif_' + Date.now(),
      id: 'notif_' + Date.now(),
      title: notifTitle,
      message: notifMessage,
      type: newStatus,
      jobTitle,
      read: false,
      createdAt: new Date().toISOString(),
    };

    // Save notification to local storage keys
    const targetApplicantId = targetApp?.applicant?._id || targetApp?.applicant?.id || targetApp?.applicant;
    const notifKeys = [
      'user_notifications',
      'notifications_global',
      targetApplicantId ? `user_notifications_${targetApplicantId}` : null,
      targetApp?.applicantEmail ? `user_notifications_${targetApp.applicantEmail}` : null,
    ].filter(Boolean);

    notifKeys.forEach((key) => {
      try {
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([newNotif, ...existing]));
      } catch (e) {}
    });

    // Dispatch real-time event
    window.dispatchEvent(new Event('notifications_updated'));

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`${API}/applications/${appId}`, { status: newStatus }, config);
    } catch (err) {
      // Network error handled seamlessly in offline mode
    }
  };

  const avatarInitials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const stats = [
    { label: 'Jobs Posted', value: postedJobs.length, icon: Briefcase, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Candidates', value: receivedApps.length, icon: Users, color: 'bg-violet-50 text-violet-600' },
    { label: 'Active Listings', value: postedJobs.length, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Hired Rate', value: receivedApps.length > 0 ? `${Math.round((receivedApps.filter(a => a.status === 'Accepted').length / receivedApps.length) * 100)}%` : '0%', icon: BarChart3, color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-lg font-bold shadow-md">
              {avatarInitials}
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Employer Workspace</p>
              <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-semibold capitalize bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
                  🏢 Employer / Recruiter
                </span>
                {user?.email && <span className="text-xs text-slate-400">{user.email}</span>}
              </div>
            </div>
          </div>
          <Link to="/post-job" className="btn-primary">
            <PlusCircle className="w-4 h-4" />
            Post New Job
          </Link>
        </div>

        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card p-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              {/* Tab headers */}
              <div className="flex items-center justify-between border-b border-slate-200 mb-6 pb-2">
                <div className="flex gap-4">
                  <button
                    onClick={() => setActiveTab('jobs')}
                    className={`text-base font-bold pb-2 border-b-2 transition-colors ${
                      activeTab === 'jobs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Jobs Posted ({postedJobs.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('applicants')}
                    className={`text-base font-bold pb-2 border-b-2 transition-colors ${
                      activeTab === 'applicants' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Candidates ({receivedApps.length})
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="space-y-4 py-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : activeTab === 'jobs' ? (
                /* Employer Jobs List */
                postedJobs.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="w-8 h-8 text-slate-400" />
                    </div>
                    <p className="text-slate-500 text-sm mb-4">No jobs posted yet.</p>
                    <Link to="/post-job" className="btn-primary inline-flex mx-auto">
                      <PlusCircle className="w-4 h-4" />
                      Post Your First Job
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {postedJobs.map((job) => (
                      <div key={job._id || job.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{job.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="w-3 h-3" /> {job.location}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-xs text-slate-500">
                              {receivedApps.filter(a => String(a.job?._id || a.job) === String(job._id || job.id)).length} applicants
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 capitalize">
                            {job.status || 'Active'}
                          </span>
                          <Link to={`/jobs/${job._id || job.id}`} className="text-slate-400 hover:text-blue-600 transition-colors">
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                /* Employer Candidates List */
                receivedApps.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-slate-400" />
                    </div>
                    <p className="text-slate-500 text-sm">No candidates have applied yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {receivedApps.map((app) => {
                      const st = STATUS_STYLES[app.status] || STATUS_STYLES.Submitted;
                      const StIcon = st.icon;
                      const jobTitle = app.job?.title || 'Unknown Position';

                      return (
                        <div key={app._id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col gap-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center text-sm font-bold">
                                {app.applicantName?.slice(0,2).toUpperCase()}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 text-[15px]">{app.applicantName}</h4>
                                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-500">
                                  <span className="flex items-center gap-1">
                                    <Mail className="w-3.5 h-3.5" />
                                    {app.applicantEmail}
                                  </span>
                                  <span>·</span>
                                  <span>Applied for <span className="font-semibold text-blue-600">{jobTitle}</span></span>
                                  {app.resumeUrl && app.resumeUrl !== 'https://example.com/resume.pdf' ? (
                                    <span className="inline-flex items-center gap-1.5 flex-wrap">
                                      <span>·</span>
                                      <button
                                        type="button"
                                        onClick={() => handleOpenResume(app)}
                                        className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0 text-xs"
                                        title="View candidate CV"
                                      >
                                        📄 View CV / Resume
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDownloadResume(app)}
                                        className="text-slate-600 hover:text-blue-700 font-medium inline-flex items-center gap-1 text-[11px] bg-slate-100 hover:bg-blue-50 px-2 py-0.5 rounded-md border border-slate-200 transition-colors cursor-pointer"
                                        title="Download resume file"
                                      >
                                        <Download className="w-3 h-3 text-blue-600" />
                                        <span>Download</span>
                                      </button>
                                    </span>
                                  ) : (
                                    <>
                                      <span>·</span>
                                      <span className="text-slate-400 italic text-[11px]">No CV attached</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="relative">
                              <select
                                value={app.status}
                                onChange={(e) => handleStatusUpdate(app._id || app.id, e.target.value)}
                                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border outline-none cursor-pointer ${st.cls}`}
                              >
                                {Object.keys(STATUS_STYLES).map((s) => (
                                  <option key={s} value={s} className="bg-white text-slate-800 font-medium">{s}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {app.coverLetter && (
                            <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
                              <p className="font-semibold text-slate-800 mb-1">Cover Letter:</p>
                              <p className="whitespace-pre-wrap">{app.coverLetter}</p>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2 justify-end">
                            <button
                              onClick={() => handleStatusUpdate(app._id || app.id, 'Shortlisted')}
                              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                app.status === 'Shortlisted'
                                  ? 'bg-amber-500 text-white shadow-sm hover:bg-amber-600'
                                  : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200'
                              }`}
                              title={app.status === 'Shortlisted' ? 'Candidate is Shortlisted' : 'Shortlist Candidate'}
                            >
                              {app.status === 'Shortlisted' ? (
                                <>
                                  <span>Shortlisted</span>
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                </>
                              ) : (
                                <>
                                  <Star className="w-3.5 h-3.5" />
                                  <span>Shortlist</span>
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(app._id || app.id, 'Accepted')}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" /> Accept
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(app._id || app.id, 'Interview Scheduled')}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                            >
                              <Users className="w-3.5 h-3.5" /> Schedule Interview
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(app._id || app.id, 'Rejected')}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Onboarding progress */}
            <div className="card p-5">
              <h3 className="font-bold text-slate-900 mb-4 text-sm">Company Onboarding</h3>
              <div className="space-y-2.5">
                {[
                  { label: 'Register Account', done: true },
                  { label: 'Verify Corporate Email', done: true },
                  { label: 'Add Company Info', done: true },
                  { label: 'Post First Job Listing', done: postedJobs.length > 0 },
                  { label: 'Receive Application', done: receivedApps.length > 0 },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className={`w-4.5 h-4.5 rounded-full flex items-center justify-center flex-shrink-0 ${item.done ? 'bg-emerald-500 text-white' : 'bg-slate-200'}`}>
                      {item.done ? <Check className="w-3 h-3 font-bold" /> : null}
                    </div>
                    <span className={`text-xs ${item.done ? 'text-slate-700 font-semibold' : 'text-slate-400'}`}>{item.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-500">{postedJobs.length > 0 ? '80%' : '60%'} Complete</span>
                  <span className="text-blue-600 font-semibold cursor-pointer hover:underline">Manage Settings</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: postedJobs.length > 0 ? '80%' : '60%' }} />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card p-5">
              <h3 className="font-bold text-slate-900 mb-4 text-sm">Recruiter Actions</h3>
              <div className="space-y-2">
                <Link to="/post-job" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                    <PlusCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Post a Job</p>
                    <p className="text-xs text-slate-500">Publish open positions</p>
                  </div>
                </Link>
                <Link to="/jobs" className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Browse Jobs</p>
                    <p className="text-xs text-slate-500">See current portal listings</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Resume Document Viewer Modal */}
      {resumeModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/75 backdrop-blur-sm animate-fade">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col h-[90vh] max-h-[850px] overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {resumeModal.applicantName?.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-white truncate">
                    {resumeModal.applicantName} - Resume
                  </h3>
                  <p className="text-xs text-slate-400 truncate">
                    {resumeModal.applicantEmail} · Applied for <span className="text-blue-300 font-medium">{resumeModal.jobTitle}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={resumeModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
                  title="Open in new window"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = resumeModal.url;
                    link.download = resumeModal.fileName;
                    link.target = '_blank';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  title="Download file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setResumeModal({ ...resumeModal, isOpen: false })}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Close viewer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body / Embedded Document */}
            <div className="flex-1 p-2 sm:p-4 bg-slate-100 flex flex-col items-center justify-center overflow-hidden">
              {/\.(pdf)$/i.test(resumeModal.fileName) ||
               (resumeModal.url.startsWith('blob:') && resumeModal.fileName.toLowerCase().endsWith('.pdf')) ? (
                <iframe
                  src={resumeModal.url}
                  title="Resume Document"
                  className="w-full flex-1 rounded-xl border border-slate-300/80 bg-white shadow-inner"
                />
              ) : (
                <div className="w-full flex-1 rounded-xl border border-slate-300/80 bg-white shadow-inner flex items-center justify-center p-8">
                  <div className="max-w-md text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <FileText className="w-8 h-8" />
                    </div>
                    <p className="font-bold text-slate-900 mb-2">This resume format needs to be downloaded</p>
                    <p className="text-sm text-slate-500 mb-5">
                      Browser preview is available for PDF files. Open or download this DOC/DOCX file from the buttons above.
                    </p>
                    <a
                      href={resumeModal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open / Download Resume
                    </a>
                  </div>
                </div>
              )}
              <div className="pt-2 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <span>Resume preview not loading?</span>
                <a
                  href={resumeModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                >
                  Open directly in new tab <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

const MOCK_POSTED_JOBS = [
  {
    _id: 'job_101',
    id: 'job_101',
    title: 'Senior Frontend Developer (React)',
    company: 'TechFlow Solutions',
    location: 'San Francisco, CA (Remote)',
    category: 'tech',
    type: 'Full-time',
    status: 'Active',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'job_102',
    id: 'job_102',
    title: 'Backend Node.js Engineer',
    company: 'Aura Cloud Infrastructure',
    location: 'Austin, TX (Hybrid)',
    category: 'tech',
    type: 'Full-time',
    status: 'Active',
    createdAt: new Date().toISOString()
  }
];

const MOCK_RECEIVED_APPS = [
  {
    _id: 'app_201',
    id: 'app_201',
    applicantName: 'Rahul Sharma',
    applicantEmail: 'rahul.sharma@example.com',
    job: { _id: 'job_101', title: 'Senior Frontend Developer (React)', company: 'TechFlow Solutions' },
    status: 'Submitted',
    coverLetter: 'I have 5 years of hands-on experience building scalable React and Next.js web applications. I would love to contribute to TechFlow Solutions.',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'app_202',
    id: 'app_202',
    applicantName: 'Priya Patel',
    applicantEmail: 'priya.patel@example.com',
    job: { _id: 'job_101', title: 'Senior Frontend Developer (React)', company: 'TechFlow Solutions' },
    status: 'Under Review',
    coverLetter: 'Expertise in TypeScript, TailwindCSS, and state management. Excited about this frontend developer opportunity!',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'app_203',
    id: 'app_203',
    applicantName: 'Ankit Kumar',
    applicantEmail: 'ankit.kumar@example.com',
    job: { _id: 'job_102', title: 'Backend Node.js Engineer', company: 'Aura Cloud Infrastructure' },
    status: 'Submitted',
    coverLetter: 'Experienced Node.js & MongoDB backend developer skilled in REST APIs, microservices, and Docker containerization.',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    createdAt: new Date().toISOString()
  }
];

export default EmployerDashboard;
