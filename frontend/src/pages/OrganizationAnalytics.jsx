import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../services/api';
import { 
  Building2, 
  BarChart3, 
  Users2, 
  Sparkles, 
  FileText, 
  PlusCircle, 
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronRight
} from 'lucide-react';

export default function OrganizationAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsApi.getOrganizationStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load organization analytics:', err);
      setError(err.response?.data?.detail || 'Failed to load organization analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-6 animate-pulse">
        <div className="h-10 w-72 bg-slate-800 rounded-lg"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-900 border border-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-96 bg-slate-900 border border-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Talent & Challenge Pipeline
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400">Application Metrics</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Organization Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time pipeline metrics on challenge engagement, applicant volume, and skill match quality.
          </p>
        </div>

        <Link
          to="/problems/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors self-start sm:self-auto shadow-lg shadow-emerald-600/25"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Challenge</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
          <button onClick={loadData} className="text-xs underline hover:text-white">
            Retry
          </button>
        </div>
      )}

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Total Problems
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">{stats?.total_problems || 0}</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Active Open
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">{stats?.open_problems || 0}</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Applications
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-400">{stats?.total_applications || 0}</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Pending
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">{stats?.pending_applications || 0}</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Accepted
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-purple-400">{stats?.accepted_applications || 0}</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Avg Match Score
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-400">
            {stats?.average_candidate_match ? `${stats.average_candidate_match}%` : 'N/A'}
          </div>
        </div>
      </div>

      {/* AI Trend Insights */}
      {stats?.ai_insights && stats.ai_insights.length > 0 && (
        <div className="p-5 rounded-2xl bg-blue-950/20 border border-blue-500/20 backdrop-blur-sm space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>AI Talent Intelligence & Pipeline Observations</span>
          </h3>
          <div className="space-y-1.5 text-xs text-blue-200/90">
            {stats.ai_insights.map((insight, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-blue-400 font-bold shrink-0">✦</span>
                <p>{insight}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Problem Breakdown Table */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          <span>Challenge Performance Breakdown</span>
        </h2>

        {!stats?.problem_performance || stats.problem_performance.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No challenges published yet. Post your first problem to start gathering candidate telemetry!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Challenge Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Applicants</th>
                  <th className="py-3 px-4 text-center">Accepted</th>
                  <th className="py-3 px-4 text-right">Avg Match</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats.problem_performance.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <Link to={`/problems/${item.id}`} className="hover:text-blue-400">
                        {item.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">{item.category}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          item.status === 'Open'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-white">
                      {item.applications_count}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                      {item.accepted_count}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-teal-400">
                      {item.average_match_score ? `${item.average_match_score}%` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to="/my-applications"
                        className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1"
                      >
                        <span>Review</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
