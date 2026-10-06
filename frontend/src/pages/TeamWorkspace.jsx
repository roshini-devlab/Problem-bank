import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { teamsApi, studentsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/formatters';
import { 
  Users2, 
  ArrowLeft, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  UserPlus, 
  Loader2, 
  AlertCircle, 
  X,
  Layers,
  ChevronDown
} from 'lucide-react';

export const TeamWorkspace = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add Task Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [submittingTask, setSubmittingTask] = useState(false);

  // Add Member Modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberUserId, setMemberUserId] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const fetchTeamData = async () => {
    setLoading(true);
    try {
      const data = await teamsApi.get(id);
      setTeam(data);
      setTasks(data.tasks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load team workspace'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    setSubmittingTask(true);
    try {
      const payload = {
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        priority: taskPriority,
        status: 'TODO',
        assigned_to: taskAssignee ? parseInt(taskAssignee, 10) : null,
      };
      const created = await teamsApi.createTask(id, payload);
      setTasks((prev) => [created, ...prev]);
      setTaskModalOpen(false);
      setTaskTitle('');
      setTaskDesc('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create task'));
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const updated = await teamsApi.updateTask(id, taskId, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status'));
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await teamsApi.deleteTask(id, taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task'));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberUserId) return;
    setAddingMember(true);
    try {
      const updatedTeam = await teamsApi.addMember(id, { user_id: parseInt(memberUserId, 10) });
      setTeam(updatedTeam);
      setMemberModalOpen(false);
      setMemberUserId('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add team member'));
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member from team?')) return;
    try {
      await teamsApi.removeMember(id, userId);
      setTeam((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.user_id !== userId),
      }));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove member'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-slate-400 text-sm">Loading workspace...</p>
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="py-16 max-w-xl mx-auto px-4 text-center">
        <div className="glass-panel p-8 rounded-3xl border border-slate-800">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white mb-2">Workspace Access Error</h2>
          <p className="text-sm text-slate-400 mb-6">{error || 'Team not found or permission denied.'}</p>
          <Link to="/teams" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
            Return to My Teams
          </Link>
        </div>
      </div>
    );
  }

  const isLeader = team.created_by === user?.id;

  const todoTasks = tasks.filter((t) => t.status === 'TODO');
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS');
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED');
  const progressPct = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <Link
        to="/teams"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to My Teams</span>
      </Link>

      {/* Top Header Card */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                Team Workspace
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-xs text-slate-400">Status: {team.status}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
              {team.name}
            </h1>
            <p className="text-sm text-blue-400 mb-2">
              Challenge Problem: <strong>{team.problem_title}</strong>
            </p>
            {team.description && (
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                {team.description}
              </p>
            )}
          </div>

          {/* Progress gauge */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 min-w-[200px]">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-400">Sprint Progress</span>
              <span className="font-bold text-white">{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              {completedTasks.length} of {tasks.length} tasks completed
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Members Sidebar (1 col) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Users2 className="w-4 h-4 text-sky-400" />
                <span>Members ({team.members.length}/{team.required_team_size || 5})</span>
              </h3>
              {isLeader && team.members.length < (team.required_team_size || 5) && (
                <button
                  onClick={() => setMemberModalOpen(true)}
                  className="p-1 rounded text-blue-400 hover:text-blue-300"
                  title="Add Member"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-3">
              {team.members.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {m.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-white truncate">{m.full_name}</p>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider">{m.role}</span>
                    </div>
                  </div>

                  {isLeader && m.user_id !== team.created_by && (
                    <button
                      onClick={() => handleRemoveMember(m.user_id)}
                      className="text-slate-500 hover:text-red-400 p-1"
                      title="Remove Member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Task Board (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-400" />
              <span>Sprint Task Kanban</span>
            </h2>

            <button
              onClick={() => setTaskModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>

          {/* 3 Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Column 1: TODO */}
            <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex flex-col">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  TO DO ({todoTasks.length})
                </span>
              </div>
              <div className="space-y-3 flex-1">
                {todoTasks.map((task) => (
                  <div key={task.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-bold text-white leading-snug">{task.title}</h4>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    {task.description && <p className="text-[11px] text-slate-400 line-clamp-2">{task.description}</p>}
                    <div className="flex items-center justify-between pt-2 text-[10px] text-slate-500">
                      <span>Assignee: {task.assignee_name || 'Unassigned'}</span>
                      <button
                        onClick={() => handleUpdateTaskStatus(task.id, 'IN_PROGRESS')}
                        className="text-blue-400 hover:underline"
                      >
                        Start →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: IN PROGRESS */}
            <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex flex-col">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  IN PROGRESS ({inProgressTasks.length})
                </span>
              </div>
              <div className="space-y-3 flex-1">
                {inProgressTasks.map((task) => (
                  <div key={task.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-bold text-white leading-snug">{task.title}</h4>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    {task.description && <p className="text-[11px] text-slate-400 line-clamp-2">{task.description}</p>}
                    <div className="flex items-center justify-between pt-2 text-[10px]">
                      <span className="text-slate-500">{task.assignee_name || 'Unassigned'}</span>
                      <button
                        onClick={() => handleUpdateTaskStatus(task.id, 'COMPLETED')}
                        className="text-emerald-400 hover:underline"
                      >
                        Done ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: COMPLETED */}
            <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex flex-col">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  COMPLETED ({completedTasks.length})
                </span>
              </div>
              <div className="space-y-3 flex-1">
                {completedTasks.map((task) => (
                  <div key={task.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 shadow-sm space-y-1.5 opacity-80">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-semibold text-slate-300 line-through">{task.title}</h4>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-[10px] text-emerald-500 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Finished
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 max-w-lg w-full relative">
            <button onClick={() => setTaskModalOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white mb-4">Create Team Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Set up PostgreSQL schema"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Task details and acceptance criteria..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Assignee
                  </label>
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {team.members.map((m) => (
                      <option key={m.user_id} value={m.user_id}>{m.full_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs font-medium border border-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTask}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 max-w-sm w-full relative">
            <button onClick={() => setMemberModalOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-2">Invite Student Innovator</h3>
            <p className="text-xs text-slate-400 mb-4">Enter user ID of teammate to add.</p>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  User ID
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 2"
                  value={memberUserId}
                  onChange={(e) => setMemberUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMemberModalOpen(false)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingMember}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamWorkspace;
