import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { problemsApi } from '../services/api';
import { getErrorMessage } from '../utils/formatters';
import { 
  Building2, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';

export const ProblemCreate = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Healthcare',
    domain: 'AI/ML',
    difficulty: 'Medium',
    required_team_size: 3,
    expected_outcome: '',
    estimated_duration: '6-8 weeks',
    status: 'Open',
  });

  const [skills, setSkills] = useState([
    { name: 'Python', required_level: 'Intermediate', is_required: true },
    { name: 'Machine Learning', required_level: 'Intermediate', is_required: true },
  ]);

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [newSkillRequired, setNewSkillRequired] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setSkills((prev) => [
      ...prev,
      {
        name: newSkillName.trim(),
        required_level: newSkillLevel,
        is_required: newSkillRequired,
      },
    ]);
    setNewSkillName('');
  };

  const handleRemoveSkill = (index) => {
    setSkills((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please provide both problem title and detailed challenge description');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        required_team_size: parseInt(formData.required_team_size, 10),
        skills,
      };
      const created = await problemsApi.create(payload);
      navigate(`/problems/${created.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish problem'));
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Healthcare', 'Sustainability', 'Cybersecurity', 'Smart Cities', 'Education', 'FinTech'];
  const domains = ['AI/ML', 'IoT/Hardware', 'Web/Mobile', 'Security', 'Data Science', 'Blockchain'];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
      <Link
        to="/problems"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Problem Bank</span>
      </Link>

      <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Publish Real-World Challenge
            </h1>
            <p className="text-xs text-slate-400">
              Submit your organization's problem statement for student innovators to discover and solve.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center gap-3 text-red-300 text-xs">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Problem Title *
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. AI-Powered Smart Microgrid Load Balancer"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Challenge Description & Problem Context *
            </label>
            <textarea
              name="description"
              required
              rows={5}
              placeholder="Explain the background, current limitations, and technical objective of the problem..."
              value={formData.description}
              onChange={handleChange}
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500 leading-relaxed"
            />
          </div>

          {/* Category, Domain, Difficulty, Team size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Domain
              </label>
              <select
                name="domain"
                value={formData.domain}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
              >
                {domains.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Difficulty
              </label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
              >
                {difficulties.map((df) => (
                  <option key={df} value={df}>{df}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Team Size (Members)
              </label>
              <input
                type="number"
                name="required_team_size"
                min={1}
                max={10}
                value={formData.required_team_size}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Expected Outcome & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Expected Outcome / Deliverable
              </label>
              <input
                type="text"
                name="expected_outcome"
                placeholder="e.g. Working prototype with API documentation"
                value={formData.expected_outcome}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Estimated Project Duration
              </label>
              <input
                type="text"
                name="estimated_duration"
                placeholder="e.g. 6 to 8 weeks"
                value={formData.estimated_duration}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Required Skills Manager */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Prerequisite Skills & Technologies
            </h3>

            {/* Existing Skills List */}
            <div className="flex flex-wrap gap-2 mb-4">
              {skills.map((s, index) => (
                <div
                  key={index}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 text-xs"
                >
                  <span className="font-semibold text-white">{s.name}</span>
                  <span className="text-[11px] text-slate-400">({s.required_level})</span>
                  {s.is_required && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1 rounded">Required</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(index)}
                    className="text-slate-500 hover:text-red-400 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Skill Form */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Skill name (e.g. Python, SQL)"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 flex-1 min-w-[150px]"
              />
              <select
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSkillRequired}
                  onChange={(e) => setNewSkillRequired(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
                />
                <span>Mandatory</span>
              </label>
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 flex justify-end gap-3">
            <Link
              to="/problems"
              className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 text-xs font-semibold"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Publish Problem Statement</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProblemCreate;
