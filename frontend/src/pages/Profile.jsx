import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { studentsApi } from '../services/api';

const POPULAR_SKILLS = [
  'Python',
  'C++',
  'Java',
  'JavaScript',
  'React',
  'FastAPI',
  'SQL',
  'PostgreSQL',
  'Machine Learning',
  'Data Science',
  'AI',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX',
  'IoT',
  'Embedded Systems',
];

const PROFICIENCIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function Profile() {
  const { user } = useAuth();

  // Profile form state
  const [profile, setProfile] = useState({
    bio: '',
    college: '',
    department: '',
    year: '',
    experience: '',
    github_url: '',
    linkedin_url: '',
    portfolio_url: '',
  });

  // Skills state
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [addingSkill, setAddingSkill] = useState(false);
  const [deletingSkillId, setDeletingSkillId] = useState(null);

  // New skill form
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Technical',
    proficiency: 'Intermediate',
    years_experience: 1.0,
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [profileData, skillsData] = await Promise.all([
        studentsApi.getProfile(),
        studentsApi.getSkills(),
      ]);

      if (profileData) {
        setProfile({
          bio: profileData.bio || '',
          college: profileData.college || '',
          department: profileData.department || '',
          year: profileData.year || '',
          experience: profileData.experience || '',
          github_url: profileData.github_url || '',
          linkedin_url: profileData.linkedin_url || '',
          portfolio_url: profileData.portfolio_url || '',
        });
      }

      setSkills(skillsData || []);
    } catch (err) {
      console.error('Failed to load profile data:', err);
      setMessage({ type: 'error', text: 'Failed to load profile. Please refresh.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      setMessage({ type: '', text: '' });
      await studentsApi.updateProfile(profile);
      setMessage({ type: 'success', text: 'Profile details saved successfully!' });
    } catch (err) {
      console.error('Save profile error:', err);
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Failed to save profile changes.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;

    try {
      setAddingSkill(true);
      setMessage({ type: '', text: '' });
      const added = await studentsApi.addSkill({
        name: newSkill.name.trim(),
        category: newSkill.category,
        proficiency: newSkill.proficiency,
        years_experience: parseFloat(newSkill.years_experience) || 1.0,
      });

      // Update skills state (replace if existing, or prepend if new)
      setSkills((prev) => {
        const idx = prev.findIndex((s) => s.skill_id === added.skill_id || s.name.toLowerCase() === added.name.toLowerCase());
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = added;
          return updated;
        }
        return [...prev, added];
      });

      setNewSkill({
        name: '',
        category: 'Technical',
        proficiency: 'Intermediate',
        years_experience: 1.0,
      });
      setMessage({ type: 'success', text: `Skill "${added.name}" added to your profile!` });
    } catch (err) {
      console.error('Add skill error:', err);
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Failed to add skill.' });
    } finally {
      setAddingSkill(false);
    }
  };

  const handleQuickAddSkill = (skillName) => {
    setNewSkill((prev) => ({ ...prev, name: skillName }));
  };

  const handleRemoveSkill = async (skillId) => {
    try {
      setDeletingSkillId(skillId);
      setMessage({ type: '', text: '' });
      await studentsApi.removeSkill(skillId);
      setSkills((prev) => prev.filter((s) => s.id !== skillId && s.skill_id !== skillId));
      setMessage({ type: 'success', text: 'Skill removed from your profile.' });
    } catch (err) {
      console.error('Remove skill error:', err);
      setMessage({ type: 'error', text: 'Failed to remove skill.' });
    } finally {
      setDeletingSkillId(null);
    }
  };

  const getProficiencyColor = (level) => {
    switch (level) {
      case 'Expert':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Advanced':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Intermediate':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-slate-800 rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-96 bg-slate-900 border border-slate-800 rounded-2xl"></div>
            <div className="h-96 bg-slate-900 border border-slate-800 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xl">
              {user?.full_name?.charAt(0) || 'S'}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">Student Innovator Profile</h1>
              <p className="text-sm text-slate-400">
                {user?.full_name} ({user?.email}) • Keep your profile and skills updated for accurate AI matching.
              </p>
            </div>
          </div>
        </div>

        {/* Global Feedback Alert */}
        {message.text && (
          <div
            className={`p-4 rounded-xl border text-sm flex items-center justify-between ${
              message.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            }`}
          >
            <span>{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })} className="text-xs opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Academic & Background Form (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-xl">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
                Academic & Bio Details
              </h2>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Bio / Summary
                  </label>
                  <textarea
                    name="bio"
                    value={profile.bio}
                    onChange={handleProfileChange}
                    rows={3}
                    placeholder="E.g., Computer Science sophomore enthusiastic about Distributed Systems, ML pipeline deployment, and hackathons."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                  ></textarea>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      College / University
                    </label>
                    <input
                      type="text"
                      name="college"
                      value={profile.college}
                      onChange={handleProfileChange}
                      placeholder="E.g., Stanford University"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Department / Major
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={profile.department}
                      onChange={handleProfileChange}
                      placeholder="E.g., Computer Science"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Graduation Year / Class
                    </label>
                    <input
                      type="text"
                      name="year"
                      value={profile.year}
                      onChange={handleProfileChange}
                      placeholder="E.g., 2026 or 3rd Year"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Experience Summary
                    </label>
                    <input
                      type="text"
                      name="experience"
                      value={profile.experience}
                      onChange={handleProfileChange}
                      placeholder="E.g., 2 hackathons, 1 research intern"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

                {/* Social & Portfolio Links */}
                <div className="pt-2 border-t border-slate-800/80 space-y-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    Portfolio & Social Profiles
                  </span>
                  <div>
                    <input
                      type="url"
                      name="github_url"
                      value={profile.github_url}
                      onChange={handleProfileChange}
                      placeholder="https://github.com/yourusername"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                  <div>
                    <input
                      type="url"
                      name="linkedin_url"
                      value={profile.linkedin_url}
                      onChange={handleProfileChange}
                      placeholder="https://linkedin.com/in/yourusername"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                  <div>
                    <input
                      type="url"
                      name="portfolio_url"
                      value={profile.portfolio_url}
                      onChange={handleProfileChange}
                      placeholder="https://yourportfolio.dev"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-colors shadow-lg shadow-indigo-600/20"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile Details'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Skills Management (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                  My Skills
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                  {skills.length} added
                </span>
              </h2>

              {/* Add Skill Form */}
              <form onSubmit={handleAddSkill} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Add / Update Skill
                </span>

                <div>
                  <input
                    type="text"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Skill name (e.g. Python, React, SQL)"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Proficiency</label>
                    <select
                      value={newSkill.proficiency}
                      onChange={(e) => setNewSkill((prev) => ({ ...prev, proficiency: e.target.value }))}
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      {PROFICIENCIES.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Years Exp.</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="20"
                      value={newSkill.years_experience}
                      onChange={(e) => setNewSkill((prev) => ({ ...prev, years_experience: e.target.value }))}
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Popular Skill Quick Click Badges */}
                <div className="pt-1">
                  <span className="text-[11px] text-slate-500 block mb-1">Quick Select:</span>
                  <div className="flex flex-wrap gap-1">
                    {POPULAR_SKILLS.slice(0, 10).map((skillName) => (
                      <button
                        key={skillName}
                        type="button"
                        onClick={() => handleQuickAddSkill(skillName)}
                        className="px-2 py-0.5 rounded text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      >
                        + {skillName}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addingSkill || !newSkill.name.trim()}
                  className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 transition-colors mt-2"
                >
                  {addingSkill ? 'Adding...' : 'Add Skill to Profile'}
                </button>
              </form>

              {/* Existing Skills List */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Your Current Skills
                </span>

                {skills.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-2">
                    No skills added yet. Add at least 3 skills to trigger AI match recommendations!
                  </p>
                ) : (
                  <div className="divide-y divide-slate-800/80">
                    {skills.map((s) => (
                      <div key={s.id || s.skill_id} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-100">{s.name}</span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getProficiencyColor(
                                s.proficiency
                              )}`}
                            >
                              {s.proficiency}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {s.years_experience} {s.years_experience === 1 ? 'year' : 'years'} experience
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s.id || s.skill_id)}
                          disabled={deletingSkillId === (s.id || s.skill_id)}
                          className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors"
                          title="Remove skill"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
