// Author: Kanak

import React, { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';

const JobModal = ({ selectedJob, setSelectedJob, setApplyingJob }) => {
  useEffect(() => {
    // Keep overlay active
  }, [selectedJob]);

  if (!selectedJob) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl ${selectedJob.logoBg} text-white font-bold text-sm flex items-center justify-center shadow-md`}>
              {selectedJob.company.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">{selectedJob.title}</h3>
              <p className="text-xs text-slate-500">{selectedJob.company} • {selectedJob.location}</p>
            </div>
          </div>
          <button onClick={() => setSelectedJob(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
            ✕
          </button>
        </div>

        <div className="flex gap-2 text-xs">
          <span className="px-3 py-1 bg-blue-50 text-blue-700 font-semibold rounded-full">{selectedJob.type}</span>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded-full">{selectedJob.salary}</span>
        </div>

        <div className="space-y-2">
          <h4 className="font-bold text-xs text-slate-900 uppercase">About the Role</h4>
          <p className="text-xs text-slate-600 leading-relaxed">{selectedJob.description}</p>
        </div>

        <div className="space-y-2">
          <h4 className="font-bold text-xs text-slate-900 uppercase">Requirements</h4>
          <ul className="space-y-1.5 text-xs text-slate-600">
            {selectedJob.requirements.map((req, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="text-blue-500 font-bold">✓</span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 flex gap-3">
          {selectedJob.applied ? (
            <button className="flex-1 py-3 bg-slate-100 text-slate-500 font-bold text-xs rounded-xl cursor-default">Application Submitted</button>
          ) : (
            <button 
              onClick={() => { setSelectedJob(null); setApplyingJob(selectedJob); }}
              className="flex-1 py-3 bg-blue-600 text-white font-bold text-xs rounded-xl shadow hover:bg-blue-700"
            >
              Apply Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobModal;
