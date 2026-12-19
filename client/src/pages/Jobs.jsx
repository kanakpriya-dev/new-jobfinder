// Author: Kanak

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Search, MapPin, Filter, SlidersHorizontal, X, ChevronDown,
  Briefcase, Clock, DollarSign, Building2, LayoutGrid, LayoutList,
  ChevronLeft, ChevronRight, RefreshCw
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';

import { INITIAL_JOBS } from '../data/mockData';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'];
const EXPERIENCE_LEVELS = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];
const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: '-salary.max', label: 'Highest Salary' },
  { value: 'salary.min', label: 'Lowest Salary' },
];

const CATEGORY_LIST = ['All', 'Technology', 'Design', 'Healthcare', 'Finance', 'Engineering', 'Education', 'Marketing', 'Remote'];

const MOCK_JOBS = INITIAL_JOBS;

const matchCategory = (job, filterCat) => {
  if (!filterCat || filterCat === 'All') return true;
  const fCat = filterCat.toLowerCase().trim();
  const jCat = (job.category || '').toLowerCase().trim();
  const jTitle = (job.title || '').toLowerCase().trim();

  if (fCat === 'remote') {
    return (
      jCat.includes('remote') ||
      job.isRemote === true ||
      (job.workplace && job.workplace.toLowerCase().includes('remote')) ||
      (job.type && job.type.toLowerCase().includes('remote')) ||
      (job.location && job.location.toLowerCase().includes('remote'))
    );
  }

  if (fCat === 'technology' || fCat === 'tech') {
    return jCat === 'tech' || jCat === 'technology' || jCat.includes('tech') || jCat.includes('software') || jTitle.includes('developer') || jTitle.includes('engineer') || jTitle.includes('react') || jTitle.includes('node') || jTitle.includes('devops') || jTitle.includes('data');
  }

  if (fCat === 'healthcare' || fCat === 'health') {
    return jCat === 'healthcare' || jCat.includes('health') || jCat.includes('medical') || jTitle.includes('health') || jTitle.includes('nurse') || jTitle.includes('doctor') || jTitle.includes('medical') || jTitle.includes('clinical') || jTitle.includes('pharma');
  }

  if (fCat === 'design') {
    return jCat === 'design' || jCat.includes('design') || jTitle.includes('designer') || jTitle.includes('ux') || jTitle.includes('ui');
  }

  if (fCat === 'finance') {
    return jCat === 'finance' || jCat.includes('finance') || jCat.includes('banking') || jTitle.includes('analyst') || jTitle.includes('finance') || jTitle.includes('accountant') || jTitle.includes('banking');
  }

  if (fCat === 'engineering') {
    return jCat === 'engineering' || jCat.includes('engineering') || jTitle.includes('engineer') || jTitle.includes('mechanical') || jTitle.includes('civil') || jTitle.includes('electrical');
  }

  if (fCat === 'education') {
    return jCat === 'education' || jCat.includes('education') || jTitle.includes('teacher') || jTitle.includes('tutor') || jTitle.includes('instructor') || jTitle.includes('professor') || jTitle.includes('school') || jTitle.includes('academic');
  }

  if (fCat === 'marketing') {
    return jCat === 'marketing' || jCat.includes('marketing') || jTitle.includes('marketing') || jTitle.includes('seo') || jTitle.includes('growth') || jTitle.includes('sales');
  }

  return jCat.includes(fCat) || fCat.includes(jCat) || jTitle.includes(fCat);
};

const Jobs = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [savedJobs, setSavedJobs] = useState(() => {
    const stored = JSON.parse(localStorage.getItem(`saved_jobs_${user?.id || 'guest'}`) || '[]');
    return stored.map((j) => (typeof j === 'string' ? j : j._id || j.id));
  });

  const handleSave = (id) => {
    const targetJob = jobs.find((j) => (j._id || j.id) === id);
    const key = `saved_jobs_${user?.id || 'guest'}`;
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    const exists = stored.some((j) => (typeof j === 'string' ? j === id : (j._id || j.id) === id));

    let updated;
    if (exists) {
      updated = stored.filter((j) => (typeof j === 'string' ? j !== id : (j._id || j.id) !== id));
      setSavedJobs((prev) => prev.filter((x) => x !== id));
    } else {
      updated = [targetJob || id, ...stored];
      setSavedJobs((prev) => [...prev, id]);
    }
    localStorage.setItem(key, JSON.stringify(updated));
  };
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || '',
    type: searchParams.get('type') || '',
    experience: searchParams.get('experience') || '',
    sort: searchParams.get('sort') || '-createdAt',
    page: parseInt(searchParams.get('page') || '1'),
    minSalary: searchParams.get('minSalary') || '',
    isRemote: searchParams.get('isRemote') || '',
  });

  useEffect(() => {
    const cat = searchParams.get('category') || '';
    const q = searchParams.get('q') || '';
    const loc = searchParams.get('location') || '';
    const type = searchParams.get('type') || '';
    const exp = searchParams.get('experience') || '';
    const sort = searchParams.get('sort') || '-createdAt';
    const page = parseInt(searchParams.get('page') || '1');
    const minSal = searchParams.get('minSalary') || '';
    const isRem = searchParams.get('isRemote') || '';

    setFilters((prev) => {
      if (
        prev.category === cat &&
        prev.q === q &&
        prev.location === loc &&
        prev.type === type &&
        prev.experience === exp &&
        prev.sort === sort &&
        prev.page === page &&
        prev.minSalary === minSal &&
        prev.isRemote === isRem
      ) return prev;

      return {
        q,
        location: loc,
        category: cat,
        type,
        experience: exp,
        sort,
        page,
        minSalary: minSal,
        isRemote: isRem,
      };
    });
  }, [searchParams]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const localJobs = JSON.parse(localStorage.getItem('all_local_jobs') || '[]');

    const applyClientFilters = (list) => {
      return list.filter((j) => {
        if (!matchCategory(j, filters.category)) return false;
        if (filters.q) {
          const kw = filters.q.toLowerCase();
          const title = (j.title || '').toLowerCase();
          const comp = (j.company || '').toLowerCase();
          const desc = (j.description || '').toLowerCase();
          const skills = Array.isArray(j.skills) ? j.skills.join(' ').toLowerCase() : (j.skill || '').toLowerCase();
          if (!title.includes(kw) && !comp.includes(kw) && !desc.includes(kw) && !skills.includes(kw)) return false;
        }
        if (filters.location) {
          const loc = filters.location.toLowerCase();
          const jLoc = (j.location || '').toLowerCase();
          const jWork = (j.workplace || '').toLowerCase();
          if (!jLoc.includes(loc) && !jWork.includes(loc)) return false;
        }
        if (filters.type) {
          const t = filters.type.toLowerCase().replace('-', '').replace(' ', '');
          const jType = (j.type || '').toLowerCase().replace('-', '').replace(' ', '');
          if (!jType.includes(t) && !t.includes(jType)) return false;
        }
        if (filters.isRemote) {
          const isRem = j.isRemote === true || (j.workplace && j.workplace.toLowerCase().includes('remote')) || (j.location && j.location.toLowerCase().includes('remote'));
          if (!isRem) return false;
        }
        return true;
      });
    };

    try {
      const res = await axios.get(`${API}/jobs?${params.toString()}`);
      const responseData = res.data;
      const jobList = responseData?.data || responseData?.jobs || (Array.isArray(responseData) ? responseData : []);
      const jobsMap = new Map();
      [...localJobs, ...jobList, ...MOCK_JOBS].forEach((j) => {
        const id = j._id || j.id;
        if (id && !jobsMap.has(id)) jobsMap.set(id, j);
      });
      const combined = Array.from(jobsMap.values());
      const filtered = applyClientFilters(combined);
      setJobs(filtered);
      setTotalJobs(filtered.length);
      setTotalPages(1);
    } catch (err) {
      const jobsMap = new Map();
      [...localJobs, ...MOCK_JOBS].forEach((j) => {
        const id = j._id || j.id;
        if (id && !jobsMap.has(id)) jobsMap.set(id, j);
      });
      const combined = Array.from(jobsMap.values());
      const filtered = applyClientFilters(combined);
      setJobs(filtered);
      setTotalJobs(filtered.length);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const setFilter = (key, value) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: value, page: 1 };
      const params = new URLSearchParams();
      Object.entries(updated).forEach(([k, v]) => {
        if (v && v !== 1) params.set(k, String(v));
      });
      setSearchParams(params, { replace: true });
      return updated;
    });
  };

  const clearFilters = () => {
    setFilters({ q: '', location: '', category: '', type: '', experience: '', sort: '-createdAt', page: 1, minSalary: '', isRemote: '' });
    setSearchParams({}, { replace: true });
  };

  const activeFilterCount = [filters.category, filters.type, filters.experience, filters.isRemote, filters.minSalary].filter(Boolean).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Search */}
            <div className="flex-1 flex items-center gap-3 bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5">
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={filters.q}
                onChange={(e) => setFilter('q', e.target.value)}
                placeholder="Job title, keyword, company..."
                className="flex-1 text-sm text-slate-800 placeholder-slate-400 outline-none bg-transparent"
              />
              {filters.q && (
                <button onClick={() => setFilter('q', '')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Location */}
            <div className="sm:w-56 flex items-center gap-3 bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5">
              <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={filters.location}
                onChange={(e) => setFilter('location', e.target.value)}
                placeholder="Location or Remote..."
                className="flex-1 text-sm text-slate-800 placeholder-slate-400 outline-none bg-transparent"
              />
            </div>

            {/* Sort */}
            <div className="relative sm:w-44">
              <select
                value={filters.sort}
                onChange={(e) => setFilter('sort', e.target.value)}
                className="w-full appearance-none bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none cursor-pointer pr-8"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                filtersOpen || activeFilterCount > 0
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-white text-blue-600 rounded-full text-xs font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* View toggle */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded-xl p-1">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-slate-200'}`}>
                <LayoutGrid className="w-4 h-4 text-slate-600" />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-slate-200'}`}>
                <LayoutList className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Category Bar / Filter panel */}
          {filtersOpen && (
            <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 animate-in space-y-4">
              {/* Category */}
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Category</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_LIST.map((c) => {
                    const isSelected = (c === 'All' && !filters.category) || filters.category?.toLowerCase() === c.toLowerCase();
                    return (
                      <button
                        key={c}
                        onClick={() => setFilter('category', c === 'All' ? '' : c)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-200">
                {/* Type */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Job Type</p>
                  <div className="flex flex-wrap gap-2">
                    {JOB_TYPES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setFilter('type', filters.type === t.toLowerCase().replace(' ', '-') ? '' : t.toLowerCase().replace(' ', '-'))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          filters.type === t.toLowerCase().replace(' ', '-')
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Experience</p>
                  <div className="flex flex-wrap gap-2">
                    {EXPERIENCE_LEVELS.map((e) => (
                      <button
                        key={e}
                        onClick={() => setFilter('experience', filters.experience === e ? '' : e)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          filters.experience === e
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Remote */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Work Mode</p>
                  <button
                    onClick={() => setFilter('isRemote', filters.isRemote ? '' : 'true')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      filters.isRemote
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    Remote Only
                  </button>
                </div>

                <div className="ml-auto flex items-end">
                  <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-500 transition-colors">
                    <X className="w-3.5 h-3.5" />
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Result count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-600">
            {loading ? 'Searching...' : (
              <>
                <span className="font-bold text-slate-900">{(totalJobs ?? 0).toLocaleString()}</span> jobs found
                {filters.category && <> in <span className="font-semibold text-blue-600">{filters.category}</span></>}
                {filters.q && <> for "<span className="font-semibold text-blue-600">{filters.q}</span>"</>}
                {filters.location && <> in <span className="font-semibold">{filters.location}</span></>}
              </>
            )}
          </p>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Clear filters
            </button>
          )}
        </div>

        {/* Jobs grid/list */}
        {loading ? (
          <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex gap-3 mb-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded-lg w-3/4" />
                    <div className="h-3 bg-slate-200 rounded-lg w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-slate-200 rounded-lg" />
                  <div className="h-3 bg-slate-200 rounded-lg w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mb-5 border border-blue-100">
              <Briefcase className="w-10 h-10 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">No jobs available</h3>
            <p className="text-slate-500 text-sm max-w-sm mb-6">
              {activeFilterCount > 0
                ? 'No jobs match your selected filters. Try clearing filters or changing terms.'
                : 'No jobs have been posted yet. Post a job to publish the first listing!'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearFilters} className="btn-primary">
                <RefreshCw className="w-4 h-4" />
                Clear Filters
              </button>
            ) : (
              <Link to="/post-job" className="btn-primary">
                Post a Job
              </Link>
            )}
          </div>
        ) : (
          <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {jobs.map((job) => (
              <JobCard
                key={job._id || job.id}
                job={job}
                onSave={isAuthenticated ? handleSave : undefined}
                saved={savedJobs.includes(job._id || job.id)}
                compact={viewMode === 'list'}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && !loading && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilter('page', filters.page - 1)}
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
              const pg = i + 1;
              return (
                <button
                  key={pg}
                  onClick={() => setFilter('page', pg)}
                  className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors ${
                    filters.page === pg
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {pg}
                </button>
              );
            })}
            <button
              disabled={filters.page >= totalPages}
              onClick={() => setFilter('page', filters.page + 1)}
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Jobs;
