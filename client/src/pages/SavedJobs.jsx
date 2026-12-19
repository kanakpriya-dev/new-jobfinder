// Author: Kanak

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import JobCard from '../components/JobCard';
import { Bookmark, Briefcase, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SavedJobs = () => {
  const { user, token } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      setLoading(true);
      const stored = localStorage.getItem(`saved_jobs_${user?.id || 'guest'}`);
      let savedItems = stored ? JSON.parse(stored) : [];

      const fullObjects = savedItems.filter((j) => typeof j === 'object' && j !== null);
      const savedIds = savedItems.map((j) => (typeof j === 'string' ? j : j._id || j.id));

      if (savedIds.length > 0) {
        try {
          const res = await axios.get(`${API}/jobs`);
          const allApiJobs = res.data?.data || res.data?.jobs || [];
          const matchedFromApi = allApiJobs.filter((j) => savedIds.includes(j._id || j.id));
          
          const map = new Map();
          [...fullObjects, ...matchedFromApi].forEach((j) => map.set(j._id || j.id, j));
          setSavedJobs(Array.from(map.values()));
        } catch (err) {
          const localAll = JSON.parse(localStorage.getItem('all_local_jobs') || '[]');
          const map = new Map();
          [...fullObjects, ...localAll].filter((j) => savedIds.includes(j._id || j.id)).forEach((j) => map.set(j._id || j.id, j));
          setSavedJobs(Array.from(map.values()));
        }
      } else {
        setSavedJobs([]);
      }
      setLoading(false);
    };

    fetchSavedJobs();
  }, [user]);

  const handleUnsave = (id) => {
    const key = `saved_jobs_${user?.id || 'guest'}`;
    const stored = localStorage.getItem(key);
    let savedItems = stored ? JSON.parse(stored) : [];
    savedItems = savedItems.filter((j) => (typeof j === 'string' ? j !== id : (j._id || j.id) !== id));
    localStorage.setItem(key, JSON.stringify(savedItems));
    setSavedJobs((prev) => prev.filter((j) => (j._id || j.id) !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-blue-600 fill-blue-600/10" />
            Saved Jobs
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View and manage the job positions you have bookmarked for later.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse h-48 bg-white" />
            ))}
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bookmark className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">No bookmarked jobs</h3>
            <p className="text-sm text-slate-500 max-w-xs mx-auto mb-6">
              Search for jobs and click the bookmark icon to save them to this list.
            </p>
            <Link to="/jobs" className="btn-primary inline-flex">
              Browse Jobs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedJobs.map((job) => (
              <JobCard
                key={job._id || job.id}
                job={job}
                onSave={handleUnsave}
                saved={true}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default SavedJobs;
