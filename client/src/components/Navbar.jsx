// Author: Kanak

import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  Briefcase, Bell, Menu, X, ChevronDown, CheckCheck, Trash2,
  LogOut, LayoutDashboard, PlusCircle, Bookmark, Settings, User
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Navbar = () => {
  const { isAuthenticated, user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const avatarInitials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  // Load & sync notifications
  const syncNotifications = async () => {
    let localNotifs = [];

    // Gather notifications from local storage fallback keys
    const keys = [
      'user_notifications',
      'notifications_global',
      user?.id ? `user_notifications_${user.id}` : null,
      user?.email ? `user_notifications_${user.email}` : null,
    ].filter(Boolean);

    keys.forEach((k) => {
      try {
        const parsed = JSON.parse(localStorage.getItem(k) || '[]');
        if (Array.isArray(parsed)) {
          localNotifs = [...localNotifs, ...parsed];
        }
      } catch (e) {}
    });

    try {
      if (token) {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get(`${API}/notifications`, config);
        const apiNotifs = res.data?.data || res.data?.notifications || [];

        const combinedMap = new Map();
        [...localNotifs, ...apiNotifs].forEach((item) => {
          const key = item._id || item.id || `${item.title}_${item.createdAt}`;
          if (!combinedMap.has(key)) combinedMap.set(key, item);
        });
        setNotifications(Array.from(combinedMap.values()));
        return;
      }
    } catch (e) {}

    // Deduplicate local notifications
    const combinedMap = new Map();
    localNotifs.forEach((item) => {
      const key = item._id || item.id || `${item.title}_${item.createdAt}`;
      if (!combinedMap.has(key)) combinedMap.set(key, item);
    });
    setNotifications(Array.from(combinedMap.values()));
  };

  useEffect(() => {
    if (isAuthenticated) {
      syncNotifications();
    }
  }, [isAuthenticated, user, token]);

  useEffect(() => {
    const handleUpdate = () => syncNotifications();
    window.addEventListener('notifications_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('notifications_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [user, token]);

  // Close mobile menu & dropdowns on route change
  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAsRead = async (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => ((n._id || n.id) === notifId ? { ...n, read: true } : n))
    );

    // Update local storage
    const keys = [
      'user_notifications',
      'notifications_global',
      user?.id ? `user_notifications_${user.id}` : null,
      user?.email ? `user_notifications_${user.email}` : null,
    ].filter(Boolean);

    keys.forEach((k) => {
      try {
        const list = JSON.parse(localStorage.getItem(k) || '[]');
        const updated = list.map((n) => ((n._id || n.id) === notifId ? { ...n, read: true } : n));
        localStorage.setItem(k, JSON.stringify(updated));
      } catch (e) {}
    });

    try {
      if (token) {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.put(`${API}/notifications/${notifId}/read`, {}, config);
      }
    } catch (e) {}
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    const keys = [
      'user_notifications',
      'notifications_global',
      user?.id ? `user_notifications_${user.id}` : null,
      user?.email ? `user_notifications_${user.email}` : null,
    ].filter(Boolean);

    keys.forEach((k) => {
      try {
        const list = JSON.parse(localStorage.getItem(k) || '[]');
        const updated = list.map((n) => ({ ...n, read: true }));
        localStorage.setItem(k, JSON.stringify(updated));
      } catch (e) {}
    });

    try {
      if (token) {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.put(`${API}/notifications/read-all`, {}, config);
      }
    } catch (e) {}
  };

  const handleClearAll = async () => {
    setNotifications([]);

    const keys = [
      'user_notifications',
      'notifications_global',
      user?.id ? `user_notifications_${user.id}` : null,
      user?.email ? `user_notifications_${user.email}` : null,
    ].filter(Boolean);

    keys.forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch (e) {}
    });

    try {
      if (token) {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`${API}/notifications`, config);
      }
    } catch (e) {}
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Base public links — always visible
  const publicLinks = [
    { to: '/', label: 'Home', exact: true },
    { to: '/jobs', label: 'Browse Jobs', exact: false },
  ];

  // Auth-only links shown in mobile menu
  const authMobileLinks = isAuthenticated
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        ...(user?.role === 'employer' ? [{ to: '/post-job', label: 'Post a Job' }] : []),
        { to: '/saved-jobs', label: 'Saved Jobs' },
      ]
    : [];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ─────────────────────────── */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-blue-700 transition-colors">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-[19px] font-bold text-slate-900 tracking-tight">
              Job<span className="text-blue-600">Finder</span>
            </span>
          </Link>

          {/* ── Desktop nav links (center) ────── */}
          <div className="hidden md:flex items-center gap-0.5">
            {publicLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.exact}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}

            {/* Employer-only "Post Job" link */}
            {isAuthenticated && user?.role === 'employer' && (
              <NavLink
                to="/post-job"
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                Post Job
              </NavLink>
            )}

            {/* Dashboard */}
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              Dashboard
            </NavLink>
          </div>

          {/* ── Right side actions ────────────── */}
          <div className="flex items-center gap-2">

            {isAuthenticated ? (
              <>
                {/* Notification bell & Dropdown */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotifOpen(!notifOpen)}
                    className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border-2 border-white shadow-sm min-w-[18px] text-center leading-none">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown Menu */}
                  {notifOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in">
                      {/* Header */}
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-b border-slate-200/80">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">Notifications</h3>
                          {unreadCount > 0 && (
                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          {unreadCount > 0 && (
                            <button
                              onClick={handleMarkAllAsRead}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                              title="Mark all as read"
                            >
                              <CheckCheck className="w-3.5 h-3.5" /> Mark read
                            </button>
                          )}
                          {notifications.length > 0 && (
                            <button
                              onClick={handleClearAll}
                              className="text-slate-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                              title="Clear all notifications"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Body / List */}
                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center text-slate-400">
                            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
                            <p className="text-xs font-medium">No notifications yet</p>
                          </div>
                        ) : (
                          notifications.map((notif) => {
                            const notifId = notif._id || notif.id;
                            return (
                              <div
                                key={notifId}
                                onClick={() => handleMarkAsRead(notifId)}
                                className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                  notif.read ? 'bg-white hover:bg-slate-50/80 opacity-75' : 'bg-blue-50/40 hover:bg-blue-50/70'
                                }`}
                              >
                                <div className="text-lg flex-shrink-0 mt-0.5">
                                  {notif.type === 'Shortlisted' ? '🎉' : notif.type === 'Rejected' ? '❌' : notif.type === 'Under Review' ? '🕐' : notif.type === 'Interview Scheduled' ? '📅' : notif.type === 'Accepted' ? '🎯' : '🔔'}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1 mb-0.5">
                                    <p className={`text-xs font-bold ${notif.read ? 'text-slate-700' : 'text-slate-900'}`}>
                                      {notif.title || 'Notification'}
                                    </p>
                                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                      {notif.createdAt ? formatTimeAgo(notif.createdAt) : 'Just now'}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600 leading-snug">{notif.message}</p>
                                </div>
                                {!notif.read && (
                                  <span className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1.5" />
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm flex-shrink-0">
                      {avatarInitials}
                    </div>
                    <span className="hidden sm:block text-sm font-semibold text-slate-800 max-w-[90px] truncate">
                      {user?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200 ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 animate-in z-50">
                      {/* User info header */}
                      <div className="px-4 py-3 border-b border-slate-100 mb-1">
                        <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
                        <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          {user?.role === 'employer' ? '🏢 Employer' : '👤 Job Seeker'}
                        </span>
                      </div>

                      {/* Menu items */}
                      <DropItem
                        icon={<LayoutDashboard className="w-4 h-4" />}
                        to="/dashboard"
                        label="Dashboard"
                        onClick={() => setDropdownOpen(false)}
                      />
                      {user?.role === 'employer' && (
                        <DropItem
                          icon={<PlusCircle className="w-4 h-4" />}
                          to="/post-job"
                          label="Post a Job"
                          onClick={() => setDropdownOpen(false)}
                        />
                      )}
                      <DropItem
                        icon={<Bookmark className="w-4 h-4" />}
                        to="/saved-jobs"
                        label="Saved Jobs"
                        onClick={() => setDropdownOpen(false)}
                      />
                      <DropItem
                        icon={<User className="w-4 h-4" />}
                        to="/profile"
                        label="My Profile"
                        onClick={() => setDropdownOpen(false)}
                      />

                      {/* Sign out */}
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4 flex-shrink-0" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Guest buttons — only show when NOT logged in */
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-primary py-2 px-5 text-sm"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger — always visible on small screens */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors ml-1"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ── Mobile Drawer ─────────────────────── */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 py-3 space-y-0.5 animate-in">
            {/* Public links */}
            {publicLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.exact}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}

            {/* Auth-only links */}
            {authMobileLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}

            {/* Auth action buttons */}
            {!isAuthenticated ? (
              <div className="flex gap-2 pt-3 pb-1 px-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 justify-center py-3"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 justify-center py-3"
                >
                  Register Free
                </Link>
              </div>
            ) : (
              <div className="pt-3 pb-1 px-1 border-t border-slate-200 mt-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

const DropItem = ({ icon, to, label, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
  >
    <span className="text-slate-400 flex-shrink-0">{icon}</span>
    <span className="font-medium">{label}</span>
  </Link>
);

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default Navbar;
