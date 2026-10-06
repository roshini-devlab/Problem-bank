import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi, recommendationsApi } from '../services/api';
import { 
  Sparkles, 
  BarChart3, 
  TrendingUp, 
  Award, 
  BookOpen, 
  Compass, 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

export default function StudentAnalytics() {
  const [stats, setStats] = useState(null);
  const [skillGaps, setSkillGaps] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsData, gapsData] = await Promise.all([
        analyticsApi.getStudentStats(),
        recommendationsApi.getSkillGaps(),
      ]);
      setStats(statsData);
      setSkillGaps(gapsData);
    } catch (err) {
      console.error('Failed to load student analytics:', err);
      setError(err.response?.data?.detail || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProficiencyPercentage = (level) => {
    switch (level) {
      case 'Expert':
        return 100;
      case 'Advanced':
        return 80;
      case 'Intermediate':
        return 60;
      default:
        return 40;
    }
  };

  const getProficiencyColor = (level) => {
    switch (level) {
      case 'Expert':
        return 'from-purple-500 to-indigo-500';
      case 'Advanced':
        return 'from-emerald-500 to-teal-400';
      case 'Intermediate':
        return 'from-blue-500 to-cyan-400';
      default:
        return 'from-slate-500 to-slate-400';
    }
  };

  if (loading) {
    return (
      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-6 animate-pulse">
        <div className="h-10 w-72 bg-slate-800 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-slate-900 border border-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-80 bg-slate-900 border border-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  const successRate = stats && stats.applications_total > 0
    ? Math.round((stats.applications_accepted / stats.applications_total) * 100)
    : 0;

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Personal Intelligence
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400">Skill Alignment & Growth</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Student Analytics & Skill Gaps
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real data-driven insights mapping your skill proficiencies to active market problems.
          </p>
        </div>

        <Link
          to="/profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors self-start sm:self-auto"
        >
          <BookOpen className="w-4 h-4" />
          <span>Update Skills Profile</span>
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

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Average Challenge Match
          </span>
          <div className="text-3xl font-extrabold text-cyan-400 flex items-baseline gap-2">
            <span>{stats?.average_match_score || 0}%</span>
            <span className="text-xs text-slate-500 font-normal">across open challenges</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Application Success Rate
          </span>
          <div className="text-3xl font-extrabold text-emerald-400 flex items-baseline gap-2">
            <span>{successRate}%</span>
            <span className="text-xs text-slate-500 font-normal">
              ({stats?.applications_accepted || 0}/{stats?.applications_total || 0} accepted)
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Verified Skills
          </span>
          <div className="text-3xl font-extrabold text-purple-400">
            {stats?.skills_count || 0}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Active Team Sprints
          </span>
          <div className="text-3xl font-extrabold text-blue-400">
            {stats?.active_teams_count || 0}
          </div>
        </div>
      </div>

      {/* Main Grid: Skills Breakdown + Domain Affinity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Verified Skills Profile (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" />
              <span>Your Technical Skill Profile</span>
            </h2>
            <span className="text-xs text-slate-400">{stats?.skills_breakdown?.length || 0} skills</span>
          </div>

          {!stats?.skills_breakdown || stats.skills_breakdown.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No skills added yet. Add your verified skills to view proficiency curves!
            </div>
          ) : (
            <div className="space-y-4">
              {stats.skills_breakdown.map((s, idx) => {
                const pct = getProficiencyPercentage(s.proficiency);
                const gradient = getProficiencyColor(s.proficiency);

                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">{s.name}</span>
                      <span className="text-slate-400">
                        <strong className="text-slate-200">{s.proficiency}</strong> ({s.years_experience} yrs)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full bg-gradient-to-r ${gradient} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Application Breakdown & Top Domains (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Applications Breakdown */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-300">
              Application Overview
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="text-slate-500 block mb-1">Submitted</span>
                <span className="text-lg font-bold text-white">{stats?.applications_total || 0}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="text-slate-500 block mb-1">Accepted</span>
                <span className="text-lg font-bold text-emerald-400">{stats?.applications_accepted || 0}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="text-slate-500 block mb-1">Under Review</span>
                <span className="text-lg font-bold text-amber-400">{stats?.applications_pending || 0}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="text-slate-500 block mb-1">Rejected</span>
                <span className="text-lg font-bold text-rose-400">{stats?.applications_rejected || 0}</span>
              </div>
            </div>
          </div>

          {/* Top Matched Domains */}
          {stats?.top_domains && stats.top_domains.length > 0 && (
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-300">
                Top Matched Domains
              </h3>
              <div className="flex flex-wrap gap-2">
                {stats.top_domains.map((dom, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                  >
                    {dom}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Skill Gaps & Unlocked Problems Section */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Skill-Gap Analysis</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Challenges Unlocked by Learning Missing Skills
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Based on required competencies across {skillGaps?.total_open_problems || 0} active open challenges.
            </p>
          </div>
        </div>

        {!skillGaps?.skill_gaps || skillGaps.skill_gaps.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No skill gaps detected! Your current profile covers all prerequisites of active problems.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {skillGaps.skill_gaps.map((gap, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      {gap.skill}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      +{gap.missing_in_problems_count} challenges
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    {gap.recommended_action}
                  </p>

                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                      Unlocked Challenges:
                    </span>
                    <ul className="text-xs text-slate-300 space-y-1">
                      {gap.unlocked_problems.slice(0, 3).map((pTitle, pIdx) => (
                        <li key={pIdx} className="flex items-center gap-1.5 truncate">
                          <span className="text-cyan-400 text-xs">→</span>
                          <span className="truncate">{pTitle}</span>
                        </li>
                      ))}
                      {gap.unlocked_problems.length > 3 && (
                        <li className="text-[11px] text-slate-500 italic">
                          +{gap.unlocked_problems.length - 3} more challenges
                        </li>
                      )}
                    </ul>
                  </div>
                </div>

                <Link
                  to="/profile"
                  className="w-full text-center py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
                >
                  Add {gap.skill} to Profile
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
