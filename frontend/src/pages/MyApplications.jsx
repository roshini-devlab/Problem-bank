import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsApi, problemsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/formatters';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Loader2, 
  Building2, 
  Users, 
  ChevronRight,
  ArrowRight
} from 'lucide-react';

export const MyApplications = () => {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const isOrg = user?.role === 'organization' || user?.role === 'admin';

  const [studentApps, setStudentApps] = useState([]);
  const [orgProblems, setOrgProblems] = useState([]);
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [problemApps, setProblemApps] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadStudentData = async () => {
    try {
      const data = await applicationsApi.myApplications();
      setStudentApps(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load applications'));
    } finally {
      setLoading(false);
    }
  };

  const loadOrgData = async () => {
    try {
      const probs = await problemsApi.myProblems();
      setOrgProblems(probs);
      if (probs.length > 0) {
        setSelectedProblemId(probs[0].id.toString());
        const apps = await applicationsApi.forProblem(probs[0].id);
        setProblemApps(apps);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load organization applications'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isStudent) {
      loadStudentData();
    } else if (isOrg) {
      loadOrgData();
    }
  }, [isStudent, isOrg]);

  const handleSelectProblem = async (problemId) => {
    setSelectedProblemId(problemId);
    setLoading(true);
    try {
      const apps = await applicationsApi.forProblem(problemId);
      setProblemApps(apps);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load applicants'));
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (appId) => {
    setActionLoading(true);
    try {
      await applicationsApi.accept(appId);
      setProblemApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: 'accepted' } : a))
      );
      setMessage('Application accepted! Student can now form a solution team.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to accept application'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (appId) => {
    setActionLoading(true);
    try {
      await applicationsApi.reject(appId);
      setProblemApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: 'rejected' } : a))
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reject application'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    setActionLoading(true);
    try {
      await applicationsApi.withdraw(appId);
      setStudentApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: 'withdrawn' } : a))
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to withdraw application'));
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Accepted
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-300">
            <XCircle className="w-3.5 h-3.5" />
            Rejected
          </span>
        );
      case 'withdrawn':
        return (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 text-slate-400">
            Withdrawn
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
            <Clock className="w-3.5 h-3.5" />
            Under Review
          </span>
        );
    }
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Applications Workflow
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {isStudent ? 'My Challenge Applications' : 'Review Candidate Applications'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isStudent
              ? 'Track the status of your submitted problem proposals.'
              : 'Evaluate student innovator pitches and accept candidates into projects.'}
          </p>
        </div>
      </div>

      {message && (
        <div className="mt-6 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-slate-400 text-sm">Loading applications...</p>
        </div>
      ) : isStudent ? (
        /* STUDENT VIEW */
        <div className="mt-8">
          {studentApps.length === 0 ? (
            <div className="text-center glass-panel p-12 rounded-3xl border border-slate-800">
              <FileText className="w-12 h-12 text-slate-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">No Applications Submitted</h3>
              <p className="text-xs text-slate-400 mb-6">
                Explore real-world challenges in the Problem Bank and apply with your technical approach.
              </p>
              <Link to="/problems" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                <span>Browse Problem Bank</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {studentApps.map((app) => (
                <div key={app.id} className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <Link to={`/problems/${app.problem_id}`} className="text-lg font-bold text-white hover:text-blue-400 transition-colors">
                        {app.problem?.title || `Problem #${app.problem_id}`}
                      </Link>
                      {getStatusBadge(app.status)}
                    </div>
                    <p className="text-xs text-slate-400">
                      Organization: <strong>{app.problem?.organization?.full_name || 'Partner Org'}</strong> • Applied on {new Date(app.created_at).toLocaleDateString()}
                    </p>
                    {app.cover_message && (
                      <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                        <span className="font-semibold text-slate-400 block mb-0.5">Your Proposal:</span>
                        "{app.cover_message}"
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                    {app.status === 'accepted' && (
                      <Link
                        to="/teams"
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm"
                      >
                        Form Team
                      </Link>
                    )}
                    {app.status === 'pending' && (
                      <button
                        onClick={() => handleWithdraw(app.id)}
                        disabled={actionLoading}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400 text-xs font-medium transition-colors"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ORGANIZATION VIEW */
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Problem Selector Sidebar */}
          <div className="lg:col-span-1 space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Your Posted Challenges
            </h3>
            {orgProblems.length === 0 ? (
              <p className="text-xs text-slate-500">No problems posted yet.</p>
            ) : (
              orgProblems.map((prob) => (
                <button
                  key={prob.id}
                  onClick={() => handleSelectProblem(prob.id.toString())}
                  className={`w-full p-3 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between ${
                    selectedProblemId === prob.id.toString()
                      ? 'bg-blue-600/15 border-blue-500/40 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate pr-2">{prob.title}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              ))
            )}
          </div>

          {/* Applications list for selected problem */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">
                Received Proposals ({problemApps.length})
              </h3>
            </div>

            {problemApps.length === 0 ? (
              <div className="p-8 text-center glass-panel rounded-2xl border border-slate-800 text-slate-400 text-xs">
                No students have applied to this challenge yet.
              </div>
            ) : (
              problemApps.map((app) => (
                <div key={app.id} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{app.student?.full_name}</h4>
                        <span className="text-xs text-slate-500">• {app.student?.email}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Applied on {new Date(app.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {getStatusBadge(app.status)}
                  </div>

                  {app.cover_message && (
                    <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                      <span className="font-semibold text-slate-400 block mb-1">Student Pitch:</span>
                      "{app.cover_message}"
                    </div>
                  )}

                  {/* Actions */}
                  {app.status === 'pending' && (
                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => handleReject(app.id)}
                        disabled={actionLoading}
                        className="px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-red-500/40 text-red-400 text-xs font-semibold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleAccept(app.id)}
                        disabled={actionLoading}
                        className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm"
                      >
                        Accept Candidate
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyApplications;
