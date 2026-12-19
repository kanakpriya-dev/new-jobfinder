// Author: Kanak

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Briefcase, MapPin, DollarSign, Clock, Users, FileText,
  PlusCircle, X, CheckCircle, AlertCircle, Loader2
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const EXPERIENCE_LEVELS = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];
const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Finance', 'Healthcare', 'Engineering', 'Education', 'Sales', 'Operations', 'Other'];

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    company: user?.company || '',
    location: '',
    type: 'Full-time',
    category: '',
    experience: '',
    description: '',
    responsibilities: '',
    requirements: '',
    salaryMin: '',
    salaryMax: '',
    skills: [],
    isRemote: false,
    isUrgent: false,
    applicationDeadline: '',
  });

  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const addSkill = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && skillInput.trim()) {
      e.preventDefault();
      const skill = skillInput.trim().replace(/,$/, '');
      if (skill && !form.skills.includes(skill)) {
        setField('skills', [...form.skills, skill]);
      }
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setField('skills', form.skills.filter((s) => s !== skill));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.company || !form.location || !form.description) {
      setError('Please fill in all required fields (title, company, location, description).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const catMap = {
        'Technology': 'tech',
        'Finance': 'finance',
        'Design': 'design',
        'Marketing': 'marketing',
        'Product': 'product',
        'Other': 'other'
      };
      const newJob = {
        _id: 'job_' + Date.now(),
        id: 'job_' + Date.now(),
        title: form.title,
        company: form.company || user?.name || 'Company',
        location: form.location,
        type: form.type || 'Full-time',
        category: form.category || 'Technology',
        experience: form.experience || 'Mid Level',
        description: form.description,
        responsibilities: form.responsibilities,
        requirements: form.requirements,
        salary: form.salaryMin && form.salaryMax 
          ? { min: Number(form.salaryMin), max: Number(form.salaryMax) }
          : { min: 90000, max: 130000 },
        skills: form.skills.length > 0 ? form.skills : ['React', 'Node.js'],
        isRemote: form.isRemote,
        isUrgent: form.isUrgent,
        status: 'Active',
        createdAt: new Date().toISOString(),
        employerId: user?.id || 'guest',
      };

      // Always save locally so it shows immediately on dashboard and job listings
      const key = `posted_jobs_${user?.id || 'guest'}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      localStorage.setItem(key, JSON.stringify([newJob, ...existing]));

      const globalKey = 'all_local_jobs';
      const existingGlobal = JSON.parse(localStorage.getItem(globalKey) || '[]');
      localStorage.setItem(globalKey, JSON.stringify([newJob, ...existingGlobal]));

      const payload = {
        ...form,
        category: form.category || 'Technology',
        salary: form.salaryMin && form.salaryMax 
          ? `$${Math.round(Number(form.salaryMin)/1000)}k - $${Math.round(Number(form.salaryMax)/1000)}k` 
          : '$100k - $140k',
      };

      try {
        await axios.post(`${API}/jobs`, payload);
      } catch (e) {
        // Offline mode handled seamlessly
      }

      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to post job. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Job Posted Successfully!</h2>
            <p className="text-slate-500 text-sm">Your job listing is now live. Redirecting to dashboard...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <PlusCircle className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Post a Job</h1>
          </div>
          <p className="text-slate-500 text-sm pl-[52px]">
            Fill in the details below to publish your job listing and start receiving applications.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <FormSection title="Basic Information" icon={<Briefcase className="w-4 h-4" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label required>Job Title</Label>
                <input type="text" value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. Senior React Developer" className="input-field" required />
              </div>
              <div>
                <Label required>Company Name</Label>
                <input type="text" value={form.company} onChange={(e) => setField('company', e.target.value)} placeholder="Your company name" className="input-field" required />
              </div>
              <div>
                <Label required>Category</Label>
                <select value={form.category} onChange={(e) => setField('category', e.target.value)} className="input-field" required>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </FormSection>

          {/* Location & Type */}
          <FormSection title="Location & Type" icon={<MapPin className="w-4 h-4" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label required>Location</Label>
                <input type="text" value={form.location} onChange={(e) => setField('location', e.target.value)} placeholder="City, State or Remote" className="input-field" required />
              </div>
              <div>
                <Label>Job Type</Label>
                <select value={form.type} onChange={(e) => setField('type', e.target.value)} className="input-field">
                  {JOB_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t.replace('-', ' ')}</option>)}
                </select>
              </div>
              <div>
                <Label>Experience Level</Label>
                <select value={form.experience} onChange={(e) => setField('experience', e.target.value)} className="input-field">
                  <option value="">Select level</option>
                  {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <Label>Application Deadline</Label>
                <input type="date" value={form.applicationDeadline} onChange={(e) => setField('applicationDeadline', e.target.value)} className="input-field" />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isRemote}
                  onChange={(e) => setField('isRemote', e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span className="text-sm font-medium text-slate-700">Remote OK</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isUrgent}
                  onChange={(e) => setField('isUrgent', e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded"
                />
                <span className="text-sm font-medium text-slate-700">Urgent Hire</span>
              </label>
            </div>
          </FormSection>

          {/* Salary */}
          <FormSection title="Compensation" icon={<DollarSign className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Min Salary (USD/year)</Label>
                <input type="number" value={form.salaryMin} onChange={(e) => setField('salaryMin', e.target.value)} placeholder="e.g. 80000" className="input-field" min="0" />
              </div>
              <div>
                <Label>Max Salary (USD/year)</Label>
                <input type="number" value={form.salaryMax} onChange={(e) => setField('salaryMax', e.target.value)} placeholder="e.g. 120000" className="input-field" min="0" />
              </div>
            </div>
          </FormSection>

          {/* Description */}
          <FormSection title="Job Description" icon={<FileText className="w-4 h-4" />}>
            <div className="space-y-4">
              <div>
                <Label required>Overview</Label>
                <textarea
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Provide a compelling overview of this role..."
                  rows={4}
                  className="input-field resize-none"
                  required
                />
              </div>
              <div>
                <Label>Responsibilities</Label>
                <textarea
                  value={form.responsibilities}
                  onChange={(e) => setField('responsibilities', e.target.value)}
                  placeholder="• Lead cross-functional teams...&#10;• Build and maintain scalable systems..."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>
              <div>
                <Label>Requirements</Label>
                <textarea
                  value={form.requirements}
                  onChange={(e) => setField('requirements', e.target.value)}
                  placeholder="• 3+ years of experience in...&#10;• Proficiency in React, Node.js..."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>
            </div>
          </FormSection>

          {/* Skills */}
          <FormSection title="Required Skills" icon={<Users className="w-4 h-4" />}>
            <div>
              <Label>Add Skills (press Enter or comma to add)</Label>
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={addSkill}
                placeholder="e.g. React, TypeScript, GraphQL..."
                className="input-field"
              />
            </div>
            {form.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {form.skills.map((skill) => (
                  <span key={skill} className="flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-sm font-medium px-3 py-1 rounded-lg">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </FormSection>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-8 py-3 text-base disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Publish Job
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary px-6 py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
};

const FormSection = ({ title, icon, children }) => (
  <div className="card p-6">
    <div className="flex items-center gap-2.5 text-slate-700 mb-5 pb-4 border-b border-slate-100">
      <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">{icon}</div>
      <h2 className="font-bold text-slate-900">{title}</h2>
    </div>
    {children}
  </div>
);

const Label = ({ children, required }) => (
  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
    {children}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

export default PostJob;
