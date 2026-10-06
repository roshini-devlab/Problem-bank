import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { healthApi } from '../services/api';
import { 
  ArrowRight, 
  Building2, 
  GraduationCap, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  ShieldCheck, 
  Activity
} from 'lucide-react';

export const Home = () => {
  const [healthStatus, setHealthStatus] = useState({ status: 'checking', service: '' });

  useEffect(() => {
    let isMounted = true;
    healthApi.check()
      .then((data) => {
        if (isMounted) setHealthStatus({ status: 'online', service: data.service });
      })
      .catch(() => {
        if (isMounted) setHealthStatus({ status: 'offline', service: 'Unavailable' });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Background radial gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[500px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[350px] bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {/* Phase Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/60 shadow-inner mb-8">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          <span className="text-xs font-medium text-slate-300">Phase 1 Architecture Live</span>
          <span className="text-slate-600">|</span>
          <span className="text-xs font-semibold text-blue-400">Foundation & Auth</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.15]">
          Find Problems. <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-400 bg-clip-text text-transparent">
            Build Solutions.
          </span>{' '}
          <br className="hidden sm:inline" />
          Create Impact.
        </h1>

        {/* Short Description */}
        <p className="mt-6 text-lg sm:text-xl text-slate-300/90 max-w-2xl mx-auto font-normal leading-relaxed">
          Problem Bank bridges the gap between mission-driven organizations and student innovators. 
          Organizations post real-world challenges, while students discover and build breakthrough solutions.
        </p>

        {/* Primary Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <Link
            to="/register"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 transition-all flex items-center justify-center gap-2 group"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/browse-problems"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-semibold text-base border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-2"
          >
            <span>Explore Problems</span>
            <span className="text-[11px] font-medium bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
              Phase 2
            </span>
          </Link>
        </div>

        {/* Live Backend Connectivity Indicator */}
        <div className="mt-12 inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
          <Activity className="w-3.5 h-3.5 text-blue-400" />
          <span>Backend API Health:</span>
          {healthStatus.status === 'online' ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Connected ({healthStatus.service})
            </span>
          ) : healthStatus.status === 'checking' ? (
            <span className="text-amber-400">Connecting...</span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-red-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
              Offline
            </span>
          )}
        </div>
      </section>

      {/* Role Ecosystem Preview Cards */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-900">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Designed for the Entire Innovation Ecosystem
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Phase 1 provides unified, secure role-based access for students, organizations, and mentors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-5">
                <GraduationCap className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Student Innovators</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Discover curated industry problems, apply student talent, build real-world portfolio projects, and connect with mentors.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-blue-400">Phase 2 Workspace</span>
              <span>Registration Active</span>
            </div>
          </div>

          {/* Organization Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5">
                <Building2 className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Organizations & NGOs</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Publish authentic challenges, tap into passionate student innovators, and review high-impact prototypes and solutions.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-indigo-400">Phase 2 Workspace</span>
              <span>Registration Active</span>
            </div>
          </div>

          {/* Mentor Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-5">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Industry Mentors</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Guide student teams with domain expertise, review milestone submissions, and cultivate next-generation tech leaders.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-purple-400">Phase 3 Workspace</span>
              <span>Registration Active</span>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-slate-800 bg-gradient-to-b from-slate-900/60 to-slate-950/80">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400 mb-3">
                <Layers className="w-4 h-4" />
                Technical Architecture
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-4">
                Built for Hackathon Agility & Enterprise Security
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Phase 1 establishes a rock-solid foundation with clean separation of concerns, modular FastAPI routers, PostgreSQL schema management via Alembic, and JWT Bearer authorization.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">
                    <strong className="text-white">Stateless JWT Auth:</strong> Bearer tokens signed with HS256, expiration tracking, and safe localStorage persistence.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">
                    <strong className="text-white">Bcrypt Passwords:</strong> One-way salted hashing. Passwords are never stored or returned in plain text.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">
                    <strong className="text-white">Role-Aware Engine:</strong> Verified roles for Student, Organization, and Mentor with strict admin isolation.
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-6 font-mono text-xs text-slate-300 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-slate-500">
                <span>Phase 1 Verification Matrix</span>
                <span className="text-emerald-400">12/12 Tests Passing</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-blue-400">POST /api/auth/register</span>
                <span className="text-slate-400">201 Created</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-blue-400">POST /api/auth/login</span>
                <span className="text-slate-400">200 OK (JWT)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-blue-400">GET /api/auth/me</span>
                <span className="text-slate-400">200 OK (Bearer)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-blue-400">GET /api/health</span>
                <span className="text-emerald-400">status: ok</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Alembic Migration</span>
                <span className="text-emerald-400">0001_initial_users</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
