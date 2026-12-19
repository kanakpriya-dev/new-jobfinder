// Author: Kanak

import React from 'react';
import { useAuth } from '../context/AuthContext';
import SeekerDashboard from './SeekerDashboard';
import EmployerDashboard from './EmployerDashboard';

const Dashboard = () => {
  const { user, updateUser } = useAuth();

  const isEmployer = user?.role === 'employer';

  const switchRole = (newRole) => {
    updateUser({ role: newRole });
  };

  return (
    <div className="w-full">
      {/* Quick Role Switcher Banner */}
      <div className="bg-slate-900 text-white px-4 sm:px-8 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shadow-inner">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Active Portal:</span>
          <span className={`font-bold px-2.5 py-0.5 rounded-full ${isEmployer ? 'bg-indigo-500 text-white' : 'bg-blue-600 text-white'}`}>
            {isEmployer ? '🏢 Employer / Recruiter View' : '👤 Job Seeker / Candidate View'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => switchRole('jobseeker')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              !isEmployer ? 'bg-blue-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            👤 Job Seeker View
          </button>
          <button
            type="button"
            onClick={() => switchRole('employer')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              isEmployer ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🏢 Employer View
          </button>
        </div>
      </div>

      {isEmployer ? <EmployerDashboard /> : <SeekerDashboard />}
    </div>
  );
};

export default Dashboard;
