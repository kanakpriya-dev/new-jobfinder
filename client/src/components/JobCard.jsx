// Author: Kanak

import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Bookmark, BookmarkCheck, Building2, ExternalLink } from 'lucide-react';

const typeColors = {
  'full-time': 'bg-blue-100 text-blue-700',
  'part-time': 'bg-violet-100 text-violet-700',
  'remote': 'bg-emerald-100 text-emerald-700',
  'contract': 'bg-amber-100 text-amber-700',
  'internship': 'bg-pink-100 text-pink-700',
};

const JobCard = ({ job, onSave, saved = false, compact = false }) => {
  let salaryText = 'Salary not disclosed';
  if (job && job.salary) {
    if (typeof job.salary === 'string') {
      salaryText = job.salary;
    } else if (typeof job.salary === 'object') {
      if (job.salary.min !== undefined && job.salary.max !== undefined) {
        salaryText = `$${(job.salary.min / 1000).toFixed(0)}k – $${(job.salary.max / 1000).toFixed(0)}k/yr`;
      } else if (job.salary.min !== undefined) {
        salaryText = `$${(job.salary.min / 1000).toFixed(0)}k+/yr`;
      }
    }
  }

  const postedDaysAgo = job.createdAt
    ? Math.max(0, Math.floor((Date.now() - new Date(job.createdAt).getTime()) / 86400000))
    : null;

  const timeLabel =
    postedDaysAgo === null
      ? ''
      : postedDaysAgo === 0
      ? 'Today'
      : postedDaysAgo === 1
      ? 'Yesterday'
      : `${postedDaysAgo}d ago`;

  const jobType = (job.type || job.jobType || 'full-time').toLowerCase();
  const typeClass = typeColors[jobType] || 'bg-slate-100 text-slate-600';

  return (
    <div className={`card p-5 flex flex-col gap-4 group ${compact ? '' : 'hover:-translate-y-0.5'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {/* Company Logo / Initials */}
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center flex-shrink-0 border border-slate-200">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-8 h-8 object-contain"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : (
              <Building2 className="w-6 h-6 text-blue-500" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-900 text-[15px] leading-tight group-hover:text-blue-600 transition-colors truncate">
              {job.title}
            </h3>
            <p className="text-sm text-slate-500 mt-0.5 truncate">{job.company}</p>
          </div>
        </div>

        {/* Save button */}
        {onSave && (
          <button
            onClick={() => onSave(job._id || job.id)}
            className={`flex-shrink-0 p-2 rounded-lg transition-all ${
              saved ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
            title={saved ? 'Unsave job' : 'Save job'}
          >
            {saved ? <BookmarkCheck className="w-4.5 h-4.5" /> : <Bookmark className="w-4.5 h-4.5" />}
          </button>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {job.category && (
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
            {job.category}
          </span>
        )}
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg capitalize ${typeClass}`}>
          {jobType}
        </span>
        {job.isRemote && (
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700">
            Remote
          </span>
        )}
        {postedDaysAgo !== null && postedDaysAgo <= 3 && (
          <span className="badge-new">New</span>
        )}
        {job.isUrgent && <span className="badge-urgent">Urgent</span>}
        {job.isFeatured && <span className="badge-hot">Featured</span>}
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
        {job.location && (
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.location}
          </span>
        )}
        {job.salary && (
          <span className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-slate-400" />
            {salaryText}
          </span>
        )}
        {timeLabel && (
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {timeLabel}
          </span>
        )}
      </div>

      {/* Skills */}
      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((s, i) => (
            <span key={i} className="text-[11px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-medium">
              {s}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="text-[11px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg font-medium">
              +{job.skills.length - 4} more
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 mt-auto border-t border-slate-100">
        <div className="text-xs text-slate-400">
          {job.applicants !== undefined && (
            <span>{job.applicants} applicant{job.applicants !== 1 ? 's' : ''}</span>
          )}
        </div>
        <Link
          to={`/jobs/${job._id || job.id}`}
          className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
        >
          View Details
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
