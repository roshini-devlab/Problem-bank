import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentsApi, problemsApi } from '../services/api';
import { getErrorMessage } from '../utils/formatters';
import { Bookmark, BookmarkX, Building2, Users, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const data = await studentsApi.getBookmarks();
      setBookmarks(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load bookmarked problems'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemove = async (problemId) => {
    try {
      await problemsApi.unbookmark(problemId);
      setBookmarks((prev) => prev.filter((b) => b.problem_id !== problemId));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove bookmark'));
    }
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Saved Challenges
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Bookmarked Problems
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Keep track of interesting problem statements you intend to apply to or research.
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-6 p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-slate-400 text-sm">Loading bookmarks...</p>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="mt-12 text-center glass-panel p-12 rounded-3xl border border-slate-800">
          <Bookmark className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">No Bookmarks Saved</h3>
          <p className="text-xs text-slate-400 mb-6">
            Click the bookmark icon on any problem card in the Problem Bank to save it here for later.
          </p>
          <Link to="/problems" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
            <span>Explore Problem Bank</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map((bm) => {
            const p = bm.problem;
            if (!p) return null;
            return (
              <div
                key={bm.id}
                className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                    <button
                      onClick={() => handleRemove(bm.problem_id)}
                      className="p-1 rounded text-slate-400 hover:text-red-400"
                      title="Remove Bookmark"
                    >
                      <BookmarkX className="w-4 h-4" />
                    </button>
                  </div>

                  <Link to={`/problems/${p.id}`} className="block hover:text-blue-400 transition-colors">
                    <h3 className="text-base font-bold text-white mb-2 line-clamp-2">{p.title}</h3>
                  </Link>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate">{p.organization?.full_name}</span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Users className="w-3.5 h-3.5" />
                    <span>{p.required_team_size} members</span>
                  </div>
                  <Link
                    to={`/problems/${p.id}`}
                    className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
