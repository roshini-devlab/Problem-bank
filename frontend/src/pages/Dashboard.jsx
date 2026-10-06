import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { analyticsApi, problemsApi } from '../services/api';
import { 
  GraduationCap, 
  Building2, 
  Sparkles, 
  Bookmark, 
  FileText, 
  Users2, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle, 
  PlusCircle, 
  BarChart3, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Compass
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stats state
  const [studentStats, setStudentStats] = useState(null);
  const [orgStats, setOrgStats] = useState(null);

  const isStudent = user?.role === 'student';
  const isOrg = user?.role === 'organization';
  const isAdmin = user?.role === 'admin';

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      if (isStudent) {
        const data = await analyticsApi.getStudentStats();
        setStudentStats(data);
      } else if (isOrg || isAdmin) {
        const data = await analyticsApi.getOrganizationStats();
        setOrgStats(data);
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
      setError(err.response?.data?.detail || 'Unable to load workspace metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user]);

  // Loading skeleton
  if (loading) {
    return (
      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8 animate-pulse">
        <div className="h-16 w-80 bg-slate-900 rounded-2xl"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
          <div className="h-72 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Personal Workspace
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400 uppercase font-medium">
              Role: <strong className="text-slate-200">{user?.role}</strong>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Innovator'} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isStudent && "Track your verified skills, AI matches, challenge applications, and active collaboration teams."}
            {isOrg && "Manage problem statements, review candidate applications, and monitor team problem-solving progress."}
            {isAdmin && "Platform administration portal. Monitor activity, moderate challenges, and manage user accounts."}
          </p>
        </div>

        {/* Action Header Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {isStudent && (
            <>
              <Link
                to="/problems"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-lg shadow-blue-600/25"
              >
                <Compass className="w-4 h-4" />
                <span>Browse Problems</span>
              </Link>
              <Link
                to="/student/analytics"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
              >
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Skill Analytics</span>
              </Link>
            </>
          )}

          {isOrg && (
            <>
              <Link
                to="/problems/create"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-lg shadow-emerald-600/25"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post Challenge</span>
              </Link>
              <Link
                to="/organization/analytics"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
              >
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Org Analytics</span>
              </Link>
            </>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors shadow-lg shadow-rose-600/25"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Moderation</span>
            </Link>
          )}
        </div>
      </div>

      {/* Global Error Banner if any */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={fetchStats} className="text-xs underline hover:text-white">
            Retry
          </button>
        </div>
      )}

      {/* ======================================================== */}
      {/* STUDENT DASHBOARD VIEW                                  */}
      {/* ======================================================== */}
      {isStudent && studentStats && (
        <div className="space-y-8">
          {/* Top Banner: Profile Completion & Quick Stats */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-purple-950/30 border border-slate-800/80 shadow-xl backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
              <div>
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider block mb-1">
                  Profile Completeness
                </span>
                <h3 className="text-lg font-bold text-white">
                  Student Profile is {studentStats.profile_completion}% Complete
                </h3>
              </div>
              <Link
                to="/profile"
                className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 shrink-0"
              >
                <span>Edit Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-400 transition-all duration-700"
                style={{ width: `${studentStats.profile_completion}%` }}
              ></div>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {studentStats.profile_completion < 100
                ? "Add portfolio links, college details, and more verified skills to maximize your AI matching accuracy."
                : "Your profile is fully optimized for intelligent challenge recommendations!"}
            </p>
          </div>

          {/* Key Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Skills */}
            <Link
              to="/profile"
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Verified Skills
                </span>
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {studentStats.skills_count}
              </div>
              <p className="text-xs text-slate-500 mt-1">Technical proficiencies</p>
            </Link>

            {/* Bookmarks */}
            <Link
              to="/bookmarks"
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Saved Challenges
                </span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Bookmark className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {studentStats.bookmarks_count}
              </div>
              <p className="text-xs text-slate-500 mt-1">Bookmarked problems</p>
            </Link>

            {/* Applications */}
            <Link
              to="/my-applications"
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Applications
                </span>
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                  <FileText className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-baseline gap-2">
                <span>{studentStats.applications_total}</span>
                {studentStats.applications_accepted > 0 && (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {studentStats.applications_accepted} accepted
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {studentStats.applications_pending} pending review
              </p>
            </Link>

            {/* Active Teams */}
            <Link
              to="/teams"
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Active Teams
                </span>
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                  <Users2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {studentStats.active_teams_count}
              </div>
              <p className="text-xs text-slate-500 mt-1">Collaborative sprints</p>
            </Link>
          </div>

          {/* AI Insights & Advice Box */}
          <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 backdrop-blur-sm space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Challenge Insights</span>
            </h3>
            <div className="space-y-1.5 text-xs text-indigo-200/90">
              {studentStats.ai_insights.map((insight, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold shrink-0">✦</span>
                  <p>{insight}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Two-Column: Recommended Problems + Quick Actions & Domains */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Top Recommended Problems (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Top AI Recommended Challenges</span>
                </h3>
                <Link
                  to="/recommendations"
                  className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                >
                  <span>View All Matches</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {studentStats.top_recommended_problems.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-500 text-xs">
                  No recommendations generated yet. Add skills to your profile to trigger matches!
                </div>
              ) : (
                <div className="space-y-3">
                  {studentStats.top_recommended_problems.map((p) => (
                    <div
                      key={p.id}
                      className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                            {p.category}
                          </span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">{p.organization_name}</span>
                        </div>
                        <Link
                          to={`/problems/${p.id}`}
                          className="font-bold text-white hover:text-blue-400 transition-colors block text-base"
                        >
                          {p.title}
                        </Link>
                        <div className="flex flex-wrap gap-1 text-[11px]">
                          {p.matching_skills.map((s, idx) => (
                            <span key={idx} className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                              ✓ {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-lg font-black text-white">
                            {p.match_percentage}%
                          </span>
                          <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            Match
                          </span>
                        </div>
                        <Link
                          to={`/problems/${p.id}`}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 transition-all"
                        >
                          View Challenge
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions & Domains (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Quick Actions Card */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Quick Actions
                </h4>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  <Link
                    to="/problems"
                    className="p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800/60 border border-slate-800/80 text-slate-200 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-blue-400" />
                      Browse Problem Bank
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                  <Link
                    to="/profile"
                    className="p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800/60 border border-slate-800/80 text-slate-200 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-purple-400" />
                      Update Skills & Bio
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                  <Link
                    to="/my-applications"
                    className="p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800/60 border border-slate-800/80 text-slate-200 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      My Applications
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                  <Link
                    to="/teams"
                    className="p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800/60 border border-slate-800/80 text-slate-200 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Users2 className="w-4 h-4 text-sky-400" />
                      Team Workspace
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                </div>
              </div>

              {/* Top Domains Card */}
              {studentStats.top_domains && studentStats.top_domains.length > 0 && (
                <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Top Matched Domains
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {studentStats.top_domains.map((d, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ORGANIZATION DASHBOARD VIEW                             */}
      {/* ======================================================== */}
      {(isOrg || isAdmin) && orgStats && (
        <div className="space-y-8">
          {/* Key Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Total Challenges
              </span>
              <div className="text-2xl font-extrabold text-white">{orgStats.total_problems}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Open Problems
              </span>
              <div className="text-2xl font-extrabold text-emerald-400">{orgStats.open_problems}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Applications
              </span>
              <div className="text-2xl font-extrabold text-blue-400">{orgStats.total_applications}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Pending Review
              </span>
              <div className="text-2xl font-extrabold text-amber-400">{orgStats.pending_applications}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Accepted
              </span>
              <div className="text-2xl font-extrabold text-purple-400">{orgStats.accepted_applications}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Avg Candidate Match
              </span>
              <div className="text-2xl font-extrabold text-teal-400">
                {orgStats.average_candidate_match ? `${orgStats.average_candidate_match}%` : 'N/A'}
              </div>
            </div>
          </div>

          {/* AI Insights Alert */}
          {orgStats.ai_insights && orgStats.ai_insights.length > 0 && (
            <div className="p-5 rounded-2xl bg-blue-950/20 border border-blue-500/20 backdrop-blur-sm space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span>Applicant Intelligence & Skill Trends</span>
              </h3>
              <div className="space-y-1.5 text-xs text-blue-200/90">
                {orgStats.ai_insights.map((insight, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-blue-400 font-bold shrink-0">✦</span>
                    <p>{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Problem Performance List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Your Problem Statements Performance</h3>
              <Link
                to="/problems/create"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create New Challenge</span>
              </Link>
            </div>

            {orgStats.problem_performance.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
                <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
                <h4 className="text-base font-bold text-white">No Problems Published Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Publish a real-world problem statement to start receiving applications and matching with top student talent.
                </p>
                <Link
                  to="/problems/create"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors"
                >
                  Post First Problem
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {orgStats.problem_performance.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all space-y-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {item.category}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                            item.status === 'Open'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <Link
                        to={`/problems/${item.id}`}
                        className="font-bold text-white hover:text-blue-400 transition-colors block text-base leading-snug"
                      >
                        {item.title}
                      </Link>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 grid grid-cols-3 text-center text-xs">
                      <div>
                        <span className="text-slate-500 text-[10px] block uppercase">Applied</span>
                        <span className="font-bold text-white text-sm">{item.applications_count}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block uppercase">Accepted</span>
                        <span className="font-bold text-emerald-400 text-sm">{item.accepted_count}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block uppercase">Avg Match</span>
                        <span className="font-bold text-blue-400 text-sm">
                          {item.average_match_score ? `${item.average_match_score}%` : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        to={`/my-applications`}
                        className="flex-1 text-center py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                      >
                        Review Applicants
                      </Link>
                      <Link
                        to={`/problems/${item.id}/edit`}
                        className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
