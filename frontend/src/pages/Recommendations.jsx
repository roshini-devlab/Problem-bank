import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recommendationsApi, problemsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function Recommendations() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookmarkingId, setBookmarkingId] = useState(null);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await recommendationsApi.getForStudent();
      setRecommendations(data || []);
    } catch (err) {
      console.error('Failed to load recommendations:', err);
      setError(err.response?.data?.detail || 'Unable to generate recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleToggleBookmark = async (problemId, currentStatus) => {
    try {
      setBookmarkingId(problemId);
      if (currentStatus) {
        await problemsApi.unbookmark(problemId);
      } else {
        await problemsApi.bookmark(problemId);
      }
      setRecommendations((prev) =>
        prev.map((item) =>
          item.problem.id === problemId
            ? { ...item, problem: { ...item.problem, is_bookmarked: !currentStatus } }
            : item
        )
      );
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    } finally {
      setBookmarkingId(null);
    }
  };

  const getMatchTheme = (pct) => {
    if (pct >= 80) {
      return {
        badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        progressBar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
        ringColor: 'stroke-emerald-400',
        label: 'High Match',
      };
    }
    if (pct >= 55) {
      return {
        badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        progressBar: 'bg-gradient-to-r from-amber-500 to-yellow-400',
        ringColor: 'stroke-amber-400',
        label: 'Good Fit',
      };
    }
    return {
      badgeBg: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      progressBar: 'bg-gradient-to-r from-sky-500 to-indigo-400',
      ringColor: 'stroke-sky-400',
      label: 'Growth Opportunity',
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
          <div className="h-10 w-72 bg-slate-800 rounded-lg"></div>
          <div className="h-6 w-96 bg-slate-800/60 rounded-md"></div>
          <div className="grid grid-cols-1 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-slate-900 border border-slate-800 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-3">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
              AI Matching Engine v2.0
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Personalized Problem Matches
            </h1>
            <p className="mt-2 text-base text-slate-400 max-w-2xl">
              Algorithms analyze your verified skills, experience level, and academic domain to match you with real-world problems where you can make an immediate impact.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Update Skills Profile
            </Link>
            <button
              onClick={fetchRecommendations}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Refresh Matches"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-center justify-between">
            <p className="text-sm">{error}</p>
            <button onClick={fetchRecommendations} className="text-xs underline hover:text-white">
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!error && recommendations.length === 0 && (
          <div className="text-center py-16 px-4 rounded-2xl bg-slate-900/40 border border-slate-800/60 max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">No Recommendations Yet</h3>
            <p className="text-sm text-slate-400">
              To help the AI matching system find ideal problem challenges for you, add your technical skills, proficiency levels, and educational details.
            </p>
            <div className="pt-2">
              <Link
                to="/profile"
                className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/20"
              >
                Set Up Your Skills Now
              </Link>
            </div>
          </div>
        )}

        {/* Recommendations List */}
        <div className="space-y-6">
          {recommendations.map((item, index) => {
            const p = item.problem;
            const m = item.match;
            const theme = getMatchTheme(m.match_percentage);

            return (
              <div
                key={p.id}
                className="relative overflow-hidden rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-200 shadow-xl backdrop-blur-sm"
              >
                {/* Ranking Ribbon */}
                <div className="absolute top-0 right-0 bg-slate-800/90 border-b border-l border-slate-700/60 px-4 py-1.5 rounded-bl-xl text-xs font-bold text-slate-300">
                  Match Rank #{index + 1}
                </div>

                <div className="p-6 sm:p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left: Main Problem Overview (7 cols) */}
                    <div className="lg:col-span-7 space-y-4">
                      {/* Meta badges */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 font-medium">
                          {p.category}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-slate-800/60 text-slate-400 border border-slate-700/40">
                          {p.domain}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-md font-medium ${
                            p.difficulty === 'Easy'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : p.difficulty === 'Medium'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {p.difficulty} Difficulty
                        </span>
                        <span className="text-slate-400">
                          By <span className="text-slate-200 font-semibold">{p.organization_name || 'Partner Org'}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <Link to={`/problems/${p.id}`} className="group block">
                        <h2 className="text-xl sm:text-2xl font-bold text-white group-hover:text-indigo-400 transition-colors">
                          {p.title}
                        </h2>
                      </Link>

                      {/* Description excerpt */}
                      <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>

                      {/* Required Skills Badges */}
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                          Required Problem Skills:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {p.skills && p.skills.length > 0 ? (
                            p.skills.map((s) => {
                              const isMatched = m.matching_skills.includes(s.name);
                              return (
                                <span
                                  key={s.id}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                                    isMatched
                                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-slate-800/80 text-slate-400 border border-slate-700/50'
                                  }`}
                                >
                                  {isMatched && (
                                    <svg className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                  )}
                                  {s.name}
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-xs text-slate-500 italic">No specific skill prerequisites declared</span>
                          )}
                        </div>
                      </div>

                      {/* Quick Meta Stats */}
                      <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-400 border-t border-slate-800/60">
                        <div className="flex items-center gap-1.5">
                          <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <span>Team Size: <strong className="text-slate-200">{p.required_team_size || 'Flexible'}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Duration: <strong className="text-slate-200">{p.estimated_duration || 'Flexible'}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Right: AI Match Analysis & Actions (5 cols) */}
                    <div className="lg:col-span-5 bg-slate-950/60 rounded-xl p-5 border border-slate-800 space-y-4">
                      {/* Score Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-slate-900 border border-slate-700">
                            <span className="text-lg font-black text-white">
                              {Math.round(m.match_percentage)}%
                            </span>
                          </div>
                          <div>
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${theme.badgeBg}`}>
                              {theme.label}
                            </span>
                            <p className="text-xs text-slate-400 mt-0.5">Calculated by AI Matching</p>
                          </div>
                        </div>

                        {/* Bookmark Button */}
                        <button
                          onClick={() => handleToggleBookmark(p.id, p.is_bookmarked)}
                          disabled={bookmarkingId === p.id}
                          className={`p-2 rounded-xl border transition-all ${
                            p.is_bookmarked
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                              : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                          title={p.is_bookmarked ? 'Remove Bookmark' : 'Bookmark this problem'}
                        >
                          <svg className="w-5 h-5" fill={p.is_bookmarked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                          </svg>
                        </button>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${theme.progressBar} transition-all duration-500`}
                          style={{ width: `${Math.min(100, Math.max(0, m.match_percentage))}%` }}
                        ></div>
                      </div>

                      {/* Skill Breakdown */}
                      <div className="space-y-2 text-xs">
                        {m.matching_skills && m.matching_skills.length > 0 && (
                          <div>
                            <span className="text-slate-400 font-semibold block mb-1">Your Matching Skills:</span>
                            <div className="flex flex-wrap gap-1">
                              {m.matching_skills.map((skill, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                  ✓ {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {m.missing_skills && m.missing_skills.length > 0 && (
                          <div>
                            <span className="text-slate-400 font-semibold block mb-1">Missing Skills to Learn:</span>
                            <div className="flex flex-wrap gap-1">
                              {m.missing_skills.map((skill, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 font-medium">
                                  • {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* AI Explanation snippet */}
                      <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200/90 leading-relaxed">
                        <p className="font-semibold text-indigo-300 mb-1 flex items-center gap-1.5">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Matching Insights:
                        </p>
                        <p>{m.explanation}</p>
                      </div>

                      {/* Skill-Gap recommendation tip */}
                      {m.skill_gap_recommendations && m.skill_gap_recommendations.length > 0 && (
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
                          <span className="font-semibold text-slate-300 block">Skill-Gap Recommendations:</span>
                          {m.skill_gap_recommendations.map((tip, idx) => (
                            <p key={idx} className="text-slate-400 flex items-start gap-1.5">
                              <span className="text-amber-400 font-bold shrink-0">→</span>
                              <span>{tip}</span>
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="pt-2 flex items-center gap-3">
                        <Link
                          to={`/problems/${p.id}`}
                          className="flex-1 text-center py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/20"
                        >
                          View Problem & Apply
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
