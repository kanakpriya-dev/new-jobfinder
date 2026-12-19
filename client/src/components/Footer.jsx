// Author: Kanak

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, Twitter, Linkedin, Github, Mail, Phone, MapPin
} from 'lucide-react';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">
              Job<span className="text-blue-400">Finder</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-slate-400">
            Connecting top talent with leading companies worldwide. Find your dream job today.
          </p>
          <div className="flex gap-3 mt-5">
            {[Twitter, Linkedin, Github].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-blue-600 flex items-center justify-center text-slate-400 hover:text-white transition-all duration-200">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Links */}
        <div>
          <h4 className="font-semibold text-white mb-4">Job Seekers</h4>
          <ul className="space-y-2.5 text-sm">
            {['Browse Jobs', 'Companies', 'Salaries', 'Career Advice', 'Resume Builder'].map((t) => (
              <li key={t}>
                <Link to="/jobs" className="text-slate-400 hover:text-white transition-colors">{t}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Employers</h4>
          <ul className="space-y-2.5 text-sm">
            {['Post a Job', 'Search Resumes', 'Employer Dashboard', 'Pricing', 'Hiring Solutions'].map((t) => (
              <li key={t}>
                <Link to="/post-job" className="text-slate-400 hover:text-white transition-colors">{t}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-white mb-4">Contact Us</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blue-400 flex-shrink-0" />
              hello@jobfinder.io
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-blue-400 flex-shrink-0" />
              +1 (800) 555-0199
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              123 Silicon Valley, San Francisco, CA 94103
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 mt-10 pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} JobFinder. All rights reserved.</p>
        <div className="flex gap-5">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">Cookies</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
