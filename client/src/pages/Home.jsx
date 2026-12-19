// Author: Kanak

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Search, MapPin, Briefcase, TrendingUp, Users, Building2,
  ArrowRight, Star, CheckCircle, Zap, Globe, Code2, Palette,
  HeartPulse, BarChart3, Wrench, GraduationCap, ChevronRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { INITIAL_JOBS } from '../data/mockData';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CATEGORIES = [
  { label: 'Technology', icon: Code2, count: '8,240', color: 'bg-blue-50 text-blue-600 border-blue-200' },
  { label: 'Design', icon: Palette, count: '3,180', color: 'bg-violet-50 text-violet-600 border-violet-200' },
  { label: 'Healthcare', icon: HeartPulse, count: '5,900', color: 'bg-rose-50 text-rose-600 border-rose-200' },
  { label: 'Finance', icon: BarChart3, count: '4,410', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { label: 'Engineering', icon: Wrench, count: '6,720', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { label: 'Education', icon: GraduationCap, count: '2,340', color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { label: 'Marketing', icon: TrendingUp, count: '3,890', color: 'bg-pink-50 text-pink-600 border-pink-200' },
  { label: 'Remote', icon: Globe, count: '12,500', color: 'bg-teal-50 text-teal-600 border-teal-200' },
];

const STATS = [
  { label: 'Jobs Posted', value: '125K+', icon: Briefcase },
  { label: 'Companies', value: '50K+', icon: Building2 },
  { label: 'Job Seekers', value: '2M+', icon: Users },
  { label: 'Placements', value: '98K+', icon: CheckCircle },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Johnson',
    role: 'Software Engineer @ Google',
    avatar: 'SJ',
    text: 'Found my dream job in under 2 weeks. The search filters are incredibly precise and the application process is seamless.',
    rating: 5,
    color: 'from-blue-400 to-indigo-500',
  },
  {
    name: 'Michael Chen',
    role: 'Product Designer @ Figma',
    avatar: 'MC',
    text: 'JobFinder made it incredibly easy to connect with top design teams. Landed 3 interviews in my first week!',
    rating: 5,
    color: 'from-violet-400 to-purple-500',
  },
  {
    name: 'Priya Patel',
    role: 'Data Analyst @ Netflix',
    avatar: 'PP',
    text: 'The salary insights and company reviews helped me negotiate a 20% higher offer. Absolutely recommend it.',
    rating: 5,
    color: 'from-rose-400 to-pink-500',
  },
];

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const [savedJobs, setSavedJobs] = useState(() => {
    const stored = JSON.parse(localStorage.getItem(`saved_jobs_${user?.id || 'guest'}`) || '[]');
    return stored.map((j) => (typeof j === 'string' ? j : j._id || j.id));
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      const localJobs = JSON.parse(localStorage.getItem('all_local_jobs') || '[]');
      try {
        const res = await axios.get(`${API}/jobs?limit=6&sort=-createdAt`);
        const responseData = res.data;
        const apiJobs = responseData?.data || responseData?.jobs || (Array.isArray(responseData) ? responseData : []) || [];
        const jobsMap = new Map();
        [...localJobs, ...apiJobs, ...INITIAL_JOBS].forEach((j) => {
          const id = j._id || j.id;
          if (id && !jobsMap.has(id)) jobsMap.set(id, j);
        });
        setFeaturedJobs(Array.from(jobsMap.values()));
      } catch (err) {
        const jobsMap = new Map();
        [...localJobs, ...INITIAL_JOBS].forEach((j) => {
          const id = j._id || j.id;
          if (id && !jobsMap.has(id)) jobsMap.set(id, j);
        });
        setFeaturedJobs(Array.from(jobsMap.values()));
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (locationQuery) params.set('location', locationQuery);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleSave = (id) => {
    const targetJob = featuredJobs.find((j) => (j._id || j.id) === id);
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

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white rounded-full blur-3xl opacity-5" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-4xl mx-auto">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm font-semibold px-4 py-2 rounded-full mb-6 border border-white/20">
              <Zap className="w-4 h-4 text-yellow-300" />
              Over 125,000 jobs available now
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
              Find Your{' '}
              <span className="relative inline-block">
                <span className="relative z-10">Dream Job</span>
                <span className="absolute -bottom-1 left-0 right-0 h-3 bg-yellow-400/30 rounded-full" />
              </span>
              <br />
              <span className="text-blue-100">Faster Than Ever</span>
            </h1>

            <p className="text-blue-100 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto mb-10">
              Connect with 50,000+ top companies. Search smarter, apply faster, and land the career you deserve — all in one place.
            </p>

            {/* Search Box */}
            <form onSubmit={handleSearch} className="bg-white rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto">
              <div className="flex-1 flex items-center gap-3 px-4 py-2">
                <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Job title, keywords, company..."
                  className="flex-1 text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent"
                />
              </div>
              <div className="w-px bg-slate-200 hidden sm:block self-stretch my-1" />
              <div className="flex-1 flex items-center gap-3 px-4 py-2">
                <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="City, state, or remote..."
                  className="flex-1 text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent"
                />
              </div>
              <button type="submit" className="btn-primary px-8 py-3 text-base justify-center rounded-xl whitespace-nowrap">
                <Search className="w-4 h-4" />
                Search Jobs
              </button>
            </form>

            {/* Popular searches */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-blue-200 text-sm">Popular:</span>
              {['React Developer', 'UI Designer', 'Data Analyst', 'Remote', 'Product Manager'].map((t) => (
                <button
                  key={t}
                  onClick={() => { setSearchQuery(t); }}
                  className="text-xs text-white bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-full transition-colors backdrop-blur-sm"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                    <p className="text-sm text-slate-500">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ─────────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-sm font-semibold text-blue-600 mb-1.5">Explore Opportunities</p>
              <h2 className="section-title text-2xl font-bold text-slate-900">Browse by Category</h2>
            </div>
            <Link to="/jobs" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:gap-2 transition-all">
              All Categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  to={`/jobs?category=${encodeURIComponent(cat.label)}`}
                  className={`flex flex-col items-start p-5 rounded-2xl border-2 bg-white hover:scale-[1.02] transition-all duration-200 shadow-sm hover:shadow-md group ${cat.color}`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${cat.color.split(' ')[0]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-slate-900 text-sm mb-1">{cat.label}</h3>
                  <p className="text-xs text-slate-500">{cat.count} jobs</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FEATURED JOBS ─────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-sm font-semibold text-blue-600 mb-1.5">Latest Openings</p>
              <h2 className="section-title text-2xl font-bold text-slate-900">Featured Jobs</h2>
            </div>
            <Link to="/jobs" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
          ) : featuredJobs.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-slate-600 font-semibold mb-3">No employer jobs posted yet.</p>
              <Link to="/post-job" className="btn-primary inline-flex px-6 py-2.5 text-sm">
                Post a Job Now
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.map((job) => (
                <JobCard
                  key={job._id || job.id}
                  job={job}
                  onSave={isAuthenticated ? handleSave : undefined}
                  saved={savedJobs.includes(job._id || job.id)}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/jobs" className="btn-primary inline-flex mx-auto px-8 py-3">
              Browse All Jobs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-br from-slate-900 to-blue-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-blue-400 mb-2">Simple Process</p>
            <h2 className="text-2xl font-bold">How JobFinder Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Your Profile', desc: 'Sign up and build a compelling profile that showcases your skills, experience, and career goals.', icon: Users },
              { step: '02', title: 'Search & Discover', desc: 'Browse thousands of curated job listings with advanced filters to find the perfect match for your skills.', icon: Search },
              { step: '03', title: 'Apply & Get Hired', desc: 'One-click apply to multiple jobs, track applications in real time, and land your dream job.', icon: CheckCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200">
                  <div className="text-6xl font-black text-blue-400/20 absolute top-4 right-4 leading-none">{item.step}</div>
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-blue-900/50">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
          {!isAuthenticated && (
            <div className="text-center mt-12">
              <Link to="/register" className="btn-primary bg-white text-blue-700 hover:bg-blue-50 px-8 py-3 text-base inline-flex mx-auto">
                Get Started for Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-blue-600 mb-2">Real Stories</p>
            <h2 className="text-2xl font-bold text-slate-900">What Our Users Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-7 hover:-translate-y-1 transition-transform duration-200">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className={`w-10 h-10 bg-gradient-to-br ${t.color} rounded-xl flex items-center justify-center text-white text-sm font-bold`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      {!isAuthenticated && (
        <section className="py-16 bg-blue-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-extrabold text-white mb-4">
              Ready to Land Your Dream Job?
            </h2>
            <p className="text-blue-100 text-lg mb-8">
              Join over 2 million job seekers and connect with top employers today — it's completely free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary bg-white text-blue-700 hover:bg-blue-50 px-8 py-3 text-base justify-center">
                Create Free Account
              </Link>
              <Link to="/jobs" className="btn-secondary bg-blue-700/40 hover:bg-blue-700/60 text-white px-8 py-3 text-base justify-center">
                Browse Jobs
              </Link>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

const MOCK_JOBS = [];

export default Home;
