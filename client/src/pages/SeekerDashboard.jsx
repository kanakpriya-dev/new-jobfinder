// Author: Kanak

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import {
  FileText, Bookmark, Clock, CheckCircle, XCircle, AlertCircle,
  Building2, MapPin, ArrowRight, Eye, Briefcase, Users, Mail, Check, Star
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

const SeekerDashboard = () => {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      setError('');
      const seekerKey = `my_applications_${user?.id || 'guest'}`;
      const localApps = JSON.parse(localStorage.getItem(seekerKey) || '[]');
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get(`${API}/applications/my`, config);
        const apiApps = res.data?.data || res.data?.applications || [];
        const map = new Map();
        [...localApps, ...apiApps, ...MOCK_APPLICATIONS].forEach(a => {
          const id = a._id || a.id;
          if (id && !map.has(id)) map.set(id, a);
        });
        setApplications(Array.from(map.values()));
      } catch (err) {
        if (err?.code !== 'ERR_NETWORK') {
          setError('Failed to retrieve applications.');
        }
        const map = new Map();
        [...localApps, ...MOCK_APPLICATIONS].forEach(a => {
          const id = a._id || a.id;
          if (id && !map.has(id)) map.set(id, a);
        });
        setApplications(Array.from(map.values()));
      } finally {
        setLoading(false);
      }
    };
    if (user && token) {
      fetchApplications();
    }
    const handleSync = () => fetchApplications();
    window.addEventListener('notifications_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('notifications_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [user, token]);

  const avatarInitials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const savedCount = JSON.parse(localStorage.getItem(`saved_jobs_${user?.id || 'guest'}`) || '[]').length;

  const stats = [
    { label: 'Jobs Applied', value: applications.length, icon: FileText, color: 'bg-blue-50 text-blue-600' },
    { label: 'Interviews Scheduled', value: applications.filter((a) => a.status === 'Interview Scheduled').length, icon: Users, color: 'bg-violet-50 text-violet-600' },
    { label: 'Offers Received', value: applications.filter((a) => a.status === 'Accepted').length, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Saved Jobs', value: savedCount, icon: Bookmark, color: 'bg-amber-50 text-amber-600' },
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
              <p className="text-sm text-slate-500 font-medium">Job Seeker Portal</p>
              <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-semibold capitalize bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
                  👤 Candidate
                </span>
                {user?.email && <span className="text-xs text-slate-400">{user.email}</span>}
              </div>
            </div>
          </div>
          <Link to="/jobs" className="btn-primary">
            <Briefcase className="w-4 h-4" />
            Find Jobs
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
          {/* Applications list */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-slate-900 text-lg">My Applications</h2>
                <Link to="/jobs" className="text-sm text-blue-600 font-semibold hover:text-blue-700 flex items-center gap-1">
                  Browse Jobs <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="space-y-4 py-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500 text-sm mb-4">No applications submitted yet. Ready to apply?</p>
                  <Link to="/jobs" className="btn-primary inline-flex mx-auto">
                    <Briefcase className="w-4 h-4" />
                    Browse Jobs
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => {
                    const st = STATUS_STYLES[app.status] || STATUS_STYLES.Submitted;
                    const StIcon = st.icon;
                    return (
                      <div key={app._id || app.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-100/50 rounded-xl hover:bg-slate-100 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {app.job?.title || app.jobTitle || 'Position'}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{app.job?.company || app.company || 'Company'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${st.cls}`}>
                            <StIcon className="w-3.5 h-3.5" />
                            {st.label}
                          </span>
                          {app.job && (
                            <Link to={`/jobs/${app.job._id || app.job.id}`} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors" title="View Job Details">
                              <Eye className="w-4 h-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Onboarding Checklist */}
            <div className="card p-5">
              <h3 className="font-bold text-slate-900 mb-4 text-sm">Onboarding Progress</h3>
              <div className="space-y-2.5">
                {[
                  { label: 'Create Account', done: true },
                  { label: 'Complete Contact Details', done: true },
                  { label: 'Add Summary Bio', done: false },
                  { label: 'Upload Resume', done: false },
                  { label: 'Submit First Application', done: applications.length > 0 },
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
                  <span className="text-slate-500">{applications.length > 0 ? '60%' : '40%'} Complete</span>
                  <span className="text-blue-600 font-semibold cursor-pointer hover:underline">Edit Profile</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: applications.length > 0 ? '60%' : '40%' }} />
                </div>
              </div>
            </div>

            {/* Support card */}
            <div className="card p-5">
              <h3 className="font-bold text-slate-900 mb-2 text-sm font-semibold">Need Assistance?</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-4">
                Our support team is here to help you get the most out of your job search journey.
              </p>
              <a href="mailto:support@jobfinder.io" className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all">
                <Mail className="w-4 h-4" />
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

const MOCK_APPLICATIONS = [
  {
    _id: 'app_201',
    id: 'app_201',
    jobTitle: 'Senior Frontend Developer (React)',
    company: 'TechFlow Solutions',
    status: 'Shortlisted',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'app_202',
    id: 'app_202',
    jobTitle: 'Backend Node.js Engineer',
    company: 'Aura Cloud Infrastructure',
    status: 'Submitted',
    createdAt: new Date().toISOString()
  }
];

export default SeekerDashboard;
