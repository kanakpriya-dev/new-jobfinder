// Author: Kanak

import React from 'react';
import { 
  LayoutDashboard, Search, Bookmark, CheckCircle, 
  Building2, PlusCircle, Briefcase, LogIn, UserPlus 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Sidebar = ({ activeNav, setActiveNav, onPostJobClick, totalJobsCount, savedJobsCount, appliedJobsCount, user }) => {
  const navigate = useNavigate();

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-200/80 shrink-0 flex flex-col justify-between p-6 font-sans">
      <div>
        <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 leading-tight">Job Creator</h1>
            <p className="text-[11px] text-slate-400 font-medium">Career Portal</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          <button 
            onClick={() => { setActiveNav('dashboard'); navigate('/'); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
              activeNav === 'dashboard' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Home Dashboard</span>
          </button>

          <button 
            onClick={() => { setActiveNav('jobs'); navigate('/jobs'); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
              activeNav === 'jobs' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Browse All Jobs</span>
            <span className="ml-auto bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold">{totalJobsCount}</span>
          </button>

          {user && (
            <>
              <button 
                onClick={() => { setActiveNav('saved'); navigate('/jobs'); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                  activeNav === 'saved' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>Saved Bookmarks</span>
                {savedJobsCount > 0 && (
                  <span className="ml-auto bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">{savedJobsCount}</span>
                )}
              </button>

              <button 
                onClick={() => { setActiveNav('applied'); navigate('/dashboard'); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                  activeNav === 'applied' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                <span>My Applications</span>
                <span className="ml-auto bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold">{appliedJobsCount}</span>
              </button>
            </>
          )}
        </nav>
      </div>

      <div className="pt-6 border-t border-slate-100 space-y-2">
        {user ? (
          <button 
            onClick={onPostJobClick}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post a New Job</span>
          </button>
        ) : (
          <div className="space-y-2">
            <Link 
              to="/login"
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
            <Link 
              to="/register"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow transition-all flex items-center justify-center gap-2"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up Free</span>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
