import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { problemsApi, recommendationsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/formatters';
import { 
  Building2, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Bookmark, 
  BookmarkCheck, 
  ArrowLeft, 
  Send, 
  Edit3, 
  Trash2, 
  Loader2, 
  X,
  Target,
  FileCheck,
  GraduationCap
} from 'lucide-react';

export const ProblemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isStudent = user?.role === 'student';
  const isOwner = user?.role === 'organization' || user?.role === 'admin';

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Apply modal
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverMessage, setCoverMessage] = useState('');
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState('');

  // AI Matching breakdown
  const [matchDetails, setMatchDetails] = useState(null);

  // Matching students for organization
  const [matchingStudents, setMatchingStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const fetchProblemDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await problemsApi.get(id);
      setProblem(data);

      // If student, calculate or fetch full recommendation breakdown
      if (isAuthenticated && isStudent) {
        try {
          const recs = await recommendationsApi.getForStudent();
          const currentRec = recs.find((r) => r.problem.id === parseInt(id, 10));
          if (currentRec) {
            setMatchDetails(currentRec.match);
          }
        } catch {
          // Fallback gracefully
        }
      }

      // If organization owner, load matching students
      if (isAuthenticated && (user.id === data.organization_id || user.role === 'admin')) {
        setLoadingStudents(true);
        problemsApi.matchingStudents(id)
          .then((stData) => setMatchingStudents(stData))
          .catch(() => {})
          .finally(() => setLoadingStudents(false));
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load problem details'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblemDetails();
  }, [id, isAuthenticated]);

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated || !problem) return;
    try {
      if (problem.is_bookmarked) {
        await problemsApi.unbookmark(problem.id);
        setProblem((prev) => ({ ...prev, is_bookmarked: false }));
      } else {
        await problemsApi.bookmark(problem.id);
        setProblem((prev) => ({ ...prev, is_bookmarked: true }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await problemsApi.apply(id, { cover_message: coverMessage });
      setApplySuccess('Application submitted successfully!');
      setProblem((prev) => ({ ...prev, user_application_status: 'pending' }));
      setTimeout(() => {
        setApplyModalOpen(false);
      }, 1500);
    } catch (err) {
      setError(getErrorMessage(err, 'Application failed to submit'));
    } finally {
      setApplying(false);
    }
  };

  const handleDeleteProblem = async () => {
    if (!window.confirm('Are you sure you want to delete this problem statement?')) return;
    try {
      await problemsApi.delete(id);
      navigate('/problems');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete problem'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-slate-400 text-sm">Loading problem details...</p>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="py-16 max-w-xl mx-auto px-4 text-center">
        <div className="glass-panel p-8 rounded-3xl border border-slate-800">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white mb-2">Problem Not Found</h2>
          <p className="text-sm text-slate-400 mb-6">{error || 'This problem statement may have been removed.'}</p>
          <Link to="/problems" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Problem Bank</span>
          </Link>
        </div>
      </div>
    );
  }

  const isOwnerUser = user?.id === problem.organization_id || user?.role === 'admin';

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Back button */}
      <Link
        to="/problems"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Problem Bank</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details (2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-8 rounded-3xl border border-slate-800">
            {/* Badges */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-blue-400 bg-blue-500/15 border border-blue-500/30 px-2.5 py-0.5 rounded-full">
                  {problem.category}
                </span>
                <span className="text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded-full">
                  {problem.domain}
                </span>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  problem.difficulty === 'Hard' ? 'text-red-400 bg-red-500/10' : problem.difficulty === 'Medium' ? 'text-amber-400 bg-amber-500/10' : 'text-emerald-400 bg-emerald-500/10'
                }`}>
                  Difficulty: {problem.difficulty}
                </span>
              </div>

              {/* Owner actions */}
              {isOwnerUser && (
                <div className="flex items-center gap-2">
                  <Link
                    to={`/problems/${problem.id}/edit`}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Link>
                  <button
                    onClick={handleDeleteProblem}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-4">
              {problem.title}
            </h1>

            {/* Organization info */}
            <div className="flex items-center gap-2 text-sm text-slate-300 mb-6 pb-6 border-b border-slate-800/80">
              <Building2 className="w-4 h-4 text-blue-400" />
              <span>Posted by <strong>{problem.organization?.full_name}</strong></span>
              <span className="text-slate-600">•</span>
              <span className="text-xs text-slate-500">
                {new Date(problem.created_at).toLocaleDateString()}
              </span>
            </div>

            {/* Full description */}
            <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4 mb-8">
              <h3 className="text-base font-bold text-white uppercase tracking-wider text-xs">
                Problem Description & Challenge Background
              </h3>
              <p className="whitespace-pre-line">{problem.description}</p>
            </div>

            {/* Expected Outcome */}
            {problem.expected_outcome && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 mb-6">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <span>Expected Deliverables & Impact</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {problem.expected_outcome}
                </p>
              </div>
            )}

            {/* Required Prerequisite Skills */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Required Technology & Skills
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {problem.skills.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-semibold text-white block">{s.name}</span>
                      <span className="text-[11px] text-slate-400">
                        Level: <strong className="text-slate-300">{s.required_level}</strong>
                      </span>
                    </div>
                    {s.is_required ? (
                      <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        Required
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
                        Nice-to-have
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* If organization owner, show matching students */}
          {isOwnerUser && (
            <div className="glass-panel p-8 rounded-3xl border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-400" />
                  <h3 className="text-lg font-bold text-white">AI-Recommended Student Candidates</h3>
                </div>
                <span className="text-xs text-slate-400">{matchingStudents.length} candidates</span>
              </div>
              <p className="text-xs text-slate-400 mb-6">
                Students ranked by AI Matching Engine based on skill overlap, proficiency weights, and domain affinity.
              </p>

              {loadingStudents ? (
                <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  <span>Calculating student match scores...</span>
                </div>
              ) : matchingStudents.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No registered student candidates yet.</p>
              ) : (
                <div className="space-y-4">
                  {matchingStudents.slice(0, 5).map((rec) => (
                    <div
                      key={rec.student.id}
                      className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-bold text-white">{rec.student.full_name}</h4>
                          <span className="text-[11px] text-slate-400">{rec.student.email}</span>
                        </div>
                        <p className="text-xs text-slate-400 mb-2">
                          {rec.profile?.college || 'Student Innovator'} • {rec.profile?.department || 'Engineering'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.skills.map((s) => (
                            <span key={s.id} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                              {s.name} ({s.proficiency})
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                          <span>{rec.match.match_percentage}% Match</span>
                        </div>
                        <p className="text-[11px] text-slate-400 max-w-[200px] text-left sm:text-right truncate">
                          {rec.match.matching_skills.join(', ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Actions & AI Match (1 col) */}
        <div className="space-y-6">
          {/* Action Card */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Project Specification
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  Team Size
                </span>
                <span className="font-semibold text-white">{problem.required_team_size} Innovators</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Estimated Duration
                </span>
                <span className="font-semibold text-white">{problem.estimated_duration || '6-8 weeks'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800/80">
                <span className="text-slate-400">Status</span>
                <span className="font-semibold text-emerald-400 uppercase">{problem.status}</span>
              </div>
            </div>

            {/* Actions for Student */}
            {isStudent && (
              <div className="pt-2 space-y-2.5">
                {problem.user_application_status ? (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center text-xs text-emerald-400 font-semibold flex items-center justify-center gap-2">
                    <FileCheck className="w-4 h-4" />
                    <span>Application Status: {problem.user_application_status.toUpperCase()}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => setApplyModalOpen(true)}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Apply to Solve Problem</span>
                  </button>
                )}

                <button
                  onClick={handleBookmarkToggle}
                  className={`w-full py-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                    problem.is_bookmarked
                      ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {problem.is_bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{problem.is_bookmarked ? 'Bookmarked in Profile' : 'Bookmark Problem'}</span>
                </button>
              </div>
            )}
          </div>

          {/* AI MATCH RESULT WIDGET (for students) */}
          {isStudent && matchDetails && (
            <div className="p-6 rounded-3xl border border-purple-500/30 bg-gradient-to-b from-purple-950/30 to-slate-900/80 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-[11px] font-bold text-purple-300">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>AI MATCH RESULT</span>
                </div>
                <span className="text-2xl font-black text-purple-400">
                  {matchDetails.match_percentage}%
                </span>
              </div>

              <h4 className="text-sm font-bold text-white mb-2">
                {matchDetails.match_percentage >= 75 ? 'Strong Skill Match' : 'Moderate Match'}
              </h4>

              {/* Matching Skills */}
              <div className="mb-4">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Matched Skills:
                </p>
                {matchDetails.matching_skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {matchDetails.matching_skills.map((s) => (
                      <span key={s} className="text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No direct skill overlap yet</p>
                )}
              </div>

              {/* Missing Skills */}
              {matchDetails.missing_skills.length > 0 && (
                <div className="mb-4">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Skill Gap / Missing:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {matchDetails.missing_skills.map((s) => (
                      <span key={s} className="text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">
                        • {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Explanation */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed mb-4">
                <span className="font-semibold text-white block mb-1">Why this match?</span>
                {matchDetails.explanation}
              </div>

              {/* Learning recommendations */}
              {matchDetails.skill_gap_recommendations.length > 0 && (
                <div className="text-xs text-slate-400 space-y-1">
                  <span className="font-semibold text-purple-300 text-[11px] block uppercase tracking-wider">
                    Recommendation:
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-slate-300">
                    {matchDetails.skill_gap_recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 max-w-lg w-full relative shadow-2xl">
            <button
              onClick={() => setApplyModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2">Apply to Solve Challenge</h3>
            <p className="text-xs text-slate-400 mb-6">
              Explain why you or your team are interested and what initial technical approach you plan to take.
            </p>

            {applySuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{applySuccess}</span>
              </div>
            )}

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Cover Message / Pitch
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe your background, skills, and how you will tackle this real-world problem..."
                  value={coverMessage}
                  onChange={(e) => setCoverMessage(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs font-medium border border-slate-800 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying || Boolean(applySuccess)}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-blue-600/30"
                >
                  {applying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProblemDetail;
