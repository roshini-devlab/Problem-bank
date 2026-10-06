import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { problemsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/formatters';
import { 
  Search, 
  Filter, 
  Sparkles, 
  Bookmark, 
  BookmarkCheck, 
  Users, 
  Building2, 
  Clock, 
  AlertCircle, 
  Loader2, 
  ArrowRight,
  PlusCircle,
  Tag
} from 'lucide-react';

export const Problems = () => {
  const { user, isAuthenticated } = useAuth();
  const isStudent = user?.role === 'student';
  const isOrg = user?.role === 'organization' || user?.role === 'admin';

  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [domain, setDomain] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [skill, setSkill] = useState('');
  const [sortBy, setSortBy] = useState(isStudent ? 'match_desc' : 'created_at_desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchProblems = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        size: 9,
        sort_by: sortBy,
      };
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (domain) params.domain = domain;
      if (difficulty) params.difficulty = difficulty;
      if (skill) params.skill = skill;

      const data = await problemsApi.list(params);
      setProblems(data.items);
      setTotalPages(data.pages);
      setTotalCount(data.total);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load problems'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, [page, category, domain, difficulty, skill, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProblems();
  };

  const handleBookmarkToggle = async (e, problemId, currentlyBookmarked) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;

    try {
      if (currentlyBookmarked) {
        await problemsApi.unbookmark(problemId);
      } else {
        await problemsApi.bookmark(problemId);
      }
      setProblems((prev) =>
        prev.map((p) =>
          p.id === problemId ? { ...p, is_bookmarked: !currentlyBookmarked } : p
        )
      );
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  const categories = ['Healthcare', 'Sustainability', 'Cybersecurity', 'Smart Cities', 'Education', 'FinTech'];
  const domains = ['AI/ML', 'IoT/Hardware', 'Web/Mobile', 'Security', 'Data Science', 'Blockchain'];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Repository
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400">
              {totalCount} Real-World Problems Available
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Problem Bank
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Discover real-world challenges posted by vetted organizations and build high-impact solutions.
          </p>
        </div>

        {isOrg && (
          <Link
            to="/problems/create"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 shrink-0 self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post New Problem</span>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-8 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search problems by keywords, domain, or technology..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            Search
          </button>
        </form>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={domain}
            onChange={(e) => { setDomain(e.target.value); setPage(1); }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Difficulties</option>
            {difficulties.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          {isStudent && (
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-purple-500 ml-auto"
            >
              <option value="match_desc">Highest AI Match</option>
              <option value="created_at_desc">Newest First</option>
              <option value="created_at_asc">Oldest First</option>
            </select>
          )}
        </div>

        {/* Active Filter Chips */}
        {(category || domain || difficulty || search) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
              Active Filters:
            </span>

            {search && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                <span>"{search}"</span>
                <button
                  type="button"
                  onClick={() => { setSearch(''); setPage(1); }}
                  className="hover:text-white"
                >
                  ✕
                </button>
              </span>
            )}

            {category && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                <span>Category: {category}</span>
                <button
                  type="button"
                  onClick={() => { setCategory(''); setPage(1); }}
                  className="hover:text-white"
                >
                  ✕
                </button>
              </span>
            )}

            {domain && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                <span>Domain: {domain}</span>
                <button
                  type="button"
                  onClick={() => { setDomain(''); setPage(1); }}
                  className="hover:text-white"
                >
                  ✕
                </button>
              </span>
            )}

            {difficulty && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                <span>Difficulty: {difficulty}</span>
                <button
                  type="button"
                  onClick={() => { setDifficulty(''); setPage(1); }}
                  className="hover:text-white"
                >
                  ✕
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setCategory('');
                setDomain('');
                setDifficulty('');
                setSearch('');
                setPage(1);
              }}
              className="text-xs text-blue-400 hover:text-blue-300 underline font-medium ml-2"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="mt-8 p-4 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center gap-3 text-red-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state with Skeletons */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="h-5 bg-slate-800 rounded w-1/3"></div>
              <div className="h-6 bg-slate-800 rounded w-4/5"></div>
              <div className="h-4 bg-slate-800/60 rounded w-1/2"></div>
              <div className="h-16 bg-slate-800/40 rounded"></div>
              <div className="h-6 bg-slate-800/40 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : problems.length === 0 ? (
        /* Empty State */
        <div className="mt-12 text-center glass-panel p-12 rounded-3xl border border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">No Problems Found</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            No challenges match your current search and filter criteria. Try adjusting or clearing your filters.
          </p>
          <button
            onClick={() => { setCategory(''); setDomain(''); setDifficulty(''); setSearch(''); setPage(1); }}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-blue-600/25"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* Problem Cards Grid */
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {problems.map((p) => {
            const matchScore = p.match_percentage;
            return (
              <div
                key={p.id}
                className="glass-panel glass-panel-hover rounded-2xl p-6 border border-slate-800 flex flex-col justify-between relative group"
              >
                <div>
                  {/* Top Bar: Domain & Bookmark */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                        {p.category}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                        {p.domain}
                      </span>
                    </div>

                    {isStudent && (
                      <button
                        onClick={(e) => handleBookmarkToggle(e, p.id, p.is_bookmarked)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          p.is_bookmarked
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                        title={p.is_bookmarked ? 'Remove Bookmark' : 'Bookmark Problem'}
                      >
                        {p.is_bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    )}
                  </div>

                  {/* Title */}
                  <Link to={`/problems/${p.id}`} className="block group-hover:text-blue-400 transition-colors">
                    <h3 className="text-lg font-bold text-white tracking-tight line-clamp-2 mb-2">
                      {p.title}
                    </h3>
                  </Link>

                  {/* Organization */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
                    <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{p.organization?.full_name || 'Organization Partner'}</span>
                  </div>

                  {/* Description preview */}
                  <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                    {p.description}
                  </p>

                  {/* Required Skills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {p.skills.slice(0, 4).map((s) => (
                      <span
                        key={s.id}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-900/90 text-slate-300 border border-slate-800"
                      >
                        {s.name}
                      </span>
                    ))}
                    {p.skills.length > 4 && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-slate-900 text-slate-500">
                        +{p.skills.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer specs & Match */}
                <div className="pt-4 border-t border-slate-800/80 mt-2 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">Difficulty:</span>
                      <span className={`font-semibold ${
                        p.difficulty === 'Hard' ? 'text-red-400' : p.difficulty === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {p.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      <span>{p.required_team_size} members</span>
                    </div>
                  </div>

                  {/* AI Match Badge (if calculated for student) */}
                  {matchScore !== null && matchScore !== undefined && (
                    <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-xs font-semibold text-purple-300">AI Match Fit</span>
                      </div>
                      <span className="text-xs font-extrabold text-purple-400">{matchScore}%</span>
                    </div>
                  )}

                  {/* Action Link */}
                  <Link
                    to={`/problems/${p.id}`}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-semibold border border-slate-800 hover:border-transparent transition-all flex items-center justify-center gap-1.5 group/btn"
                  >
                    <span>View Problem</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-400 px-3">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Problems;
