import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teamsApi, problemsApi, applicationsApi } from '../services/api';
import { getErrorMessage } from '../utils/formatters';
import { 
  Users2, 
  Plus, 
  ArrowRight, 
  Shield, 
  CheckCircle, 
  Clock, 
  Loader2, 
  AlertCircle,
  X
} from 'lucide-react';

export const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchTeamsAndProblems = async () => {
    setLoading(true);
    try {
      const [teamsData, probsData] = await Promise.all([
        teamsApi.myTeams(),
        problemsApi.list({ size: 50 }),
      ]);
      setTeams(teamsData);
      setProblems(probsData.items);
      if (probsData.items.length > 0) {
        setSelectedProblemId(probsData.items[0].id.toString());
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load teams'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamsAndProblems();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim() || !selectedProblemId) return;

    setCreating(true);
    try {
      const newTeam = await teamsApi.create({
        problem_id: parseInt(selectedProblemId, 10),
        name: teamName.trim(),
        description: teamDesc.trim(),
      });
      setTeams((prev) => [newTeam, ...prev]);
      setModalOpen(false);
      setTeamName('');
      setTeamDesc('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to form team'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Collaboration
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            My Innovation Teams
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Form multidisciplinary student teams, coordinate milestones, and build collaborative prototypes.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Form New Team</span>
        </button>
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
          <p className="text-slate-400 text-sm">Loading teams...</p>
        </div>
      ) : teams.length === 0 ? (
        <div className="mt-12 text-center glass-panel p-12 rounded-3xl border border-slate-800">
          <Users2 className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">No Teams Formed Yet</h3>
          <p className="text-xs text-slate-400 mb-6 max-w-md mx-auto">
            Form a team for an accepted challenge problem to access task kanban boards and assign roles.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Team</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((t) => (
            <div
              key={t.id}
              className="glass-panel glass-panel-hover rounded-2xl p-6 border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                    Status: {t.status}
                  </span>
                  <span className="text-xs text-slate-500">
                    {t.members.length} / {t.required_team_size || 5} members
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-1.5">{t.name}</h3>
                <p className="text-xs text-blue-400 mb-3">
                  Problem: {t.problem_title || 'Assigned Challenge'}
                </p>

                {t.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {t.description}
                  </p>
                )}

                {/* Member avatars */}
                <div className="flex items-center gap-1.5 mb-4">
                  {t.members.map((m) => (
                    <div
                      key={m.id}
                      className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-200"
                      title={`${m.full_name} (${m.role})`}
                    >
                      {m.full_name.charAt(0).toUpperCase()}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {t.tasks.length} active tasks
                </span>
                <Link
                  to={`/teams/${t.id}`}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-800 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <span>Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 max-w-lg w-full relative shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2">Form a Problem Solution Team</h3>
            <p className="text-xs text-slate-400 mb-6">
              Create a team workspace to collaborate with peers, divide tasks, and implement the solution.
            </p>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Select Problem Challenge *
                </label>
                <select
                  value={selectedProblemId}
                  onChange={(e) => setSelectedProblemId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                >
                  {problems.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Neural Innovators"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Team Mission / Description
                </label>
                <textarea
                  rows={3}
                  placeholder="What is your team's objective and core focus?"
                  value={teamDesc}
                  onChange={(e) => setTeamDesc(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs font-medium border border-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 flex items-center gap-1.5"
                >
                  {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Team</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;
