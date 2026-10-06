import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatRole } from '../utils/formatters';
import NotificationDropdown from './NotificationDropdown';
import { 
  Lightbulb, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  User, 
  Sparkles,
  ArrowRight,
  Bookmark,
  FileText,
  Users2,
  PlusCircle,
  Compass,
  BarChart3,
  ShieldCheck
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinkClasses = ({ isActive }) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
      isActive 
        ? 'text-blue-400 bg-blue-500/10' 
        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
    }`;

  const isStudent = user?.role === 'student';
  const isOrg = user?.role === 'organization';
  const isAdmin = user?.role === 'admin';

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center space-x-3 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform duration-200">
              <Lightbulb className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
                PROBLEM BANK
                <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  MVP
                </span>
              </span>
              <span className="text-[11px] text-slate-400 -mt-1 hidden sm:block">
                Real-World Problems × Student Innovators
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            <NavLink to="/" className={navLinkClasses} end>
              Home
            </NavLink>
            <NavLink to="/problems" className={navLinkClasses}>
              <Compass className="w-4 h-4 text-blue-400" />
              <span>Problem Bank</span>
            </NavLink>

            {isAuthenticated && isStudent && (
              <>
                <NavLink to="/recommendations" className={navLinkClasses}>
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>AI Match</span>
                </NavLink>
                <NavLink to="/bookmarks" className={navLinkClasses}>
                  <Bookmark className="w-4 h-4 text-amber-400" />
                  <span>Bookmarks</span>
                </NavLink>
                <NavLink to="/my-applications" className={navLinkClasses}>
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Applications</span>
                </NavLink>
                <NavLink to="/teams" className={navLinkClasses}>
                  <Users2 className="w-4 h-4 text-sky-400" />
                  <span>Teams</span>
                </NavLink>
                <NavLink to="/student/analytics" className={navLinkClasses}>
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>Analytics</span>
                </NavLink>
              </>
            )}

            {isAuthenticated && isOrg && (
              <>
                <NavLink to="/problems/create" className={navLinkClasses}>
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  <span>Post Problem</span>
                </NavLink>
                <NavLink to="/my-applications" className={navLinkClasses}>
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>Review Applicants</span>
                </NavLink>
                <NavLink to="/organization/analytics" className={navLinkClasses}>
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>Analytics</span>
                </NavLink>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <>
                <NavLink to="/admin" className={navLinkClasses}>
                  <ShieldCheck className="w-4 h-4 text-rose-400" />
                  <span>Admin Moderation</span>
                </NavLink>
                <NavLink to="/problems/create" className={navLinkClasses}>
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  <span>Post Problem</span>
                </NavLink>
                <NavLink to="/organization/analytics" className={navLinkClasses}>
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>Org Analytics</span>
                </NavLink>
              </>
            )}

            {isAuthenticated && (
              <NavLink to="/dashboard" className={navLinkClasses}>
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </NavLink>
            )}
          </nav>

          {/* Desktop Auth State Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Notification Dropdown Bell */}
                <NotificationDropdown />

                {isStudent && (
                  <Link
                    to="/profile"
                    className="text-xs text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    <span>My Profile</span>
                  </Link>
                )}

                <div className="flex items-center space-x-2.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                    {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-200 max-w-[120px] truncate">
                      {user?.full_name}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                      {user?.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                  title="Sign out of your account"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white px-3.5 py-2 rounded-lg hover:bg-slate-800/80 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg shadow-sm shadow-blue-600/30 transition-all flex items-center gap-1.5 group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-800 bg-slate-950/95 px-4 pt-2 pb-4 space-y-1.5">
          <NavLink
            to="/"
            end
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-base font-medium ${
                isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/problems"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-base font-medium ${
                isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
              }`
            }
          >
            Problem Bank
          </NavLink>

          {isAuthenticated && isStudent && (
            <>
              <NavLink
                to="/recommendations"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                AI Recommendations
              </NavLink>
              <NavLink
                to="/bookmarks"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Bookmarked Problems
              </NavLink>
              <NavLink
                to="/my-applications"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                My Applications
              </NavLink>
              <NavLink
                to="/teams"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                My Teams
              </NavLink>
              <NavLink
                to="/student/analytics"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Analytics & Skill Profile
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Student Profile & Skills
              </NavLink>
            </>
          )}

          {isAuthenticated && isOrg && (
            <>
              <NavLink
                to="/problems/create"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Post New Problem
              </NavLink>
              <NavLink
                to="/my-applications"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Review Applications
              </NavLink>
              <NavLink
                to="/organization/analytics"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Organization Analytics
              </NavLink>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <NavLink
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-rose-400 bg-rose-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Admin Moderation
              </NavLink>
              <NavLink
                to="/problems/create"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Post New Problem
              </NavLink>
              <NavLink
                to="/organization/analytics"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-base font-medium ${
                    isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                Platform Analytics
              </NavLink>
            </>
          )}

          {isAuthenticated && (
            <NavLink
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-base font-medium ${
                  isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              Dashboard
            </NavLink>
          )}

          <div className="pt-4 border-t border-slate-800 mt-2">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-3 px-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
                    {user?.full_name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{user?.full_name}</p>
                    <p className="text-xs text-slate-400">{formatRole(user?.role)}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2 text-sm font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
