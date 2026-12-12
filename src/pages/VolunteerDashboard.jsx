import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  CalendarCheck2,
  ClipboardList,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Edit3,
  Save,
  X,
  Compass,
  Trash2,
  Award,
  Sparkles,
  Building2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { voluntraService } from '../services/voluntraService';
import { CATEGORIES } from '../data/seedData';

const STATUS_BADGES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-teal-50 text-teal-800 border-teal-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  cancelled: 'bg-stone-100 text-stone-600 border-stone-200',
};

export default function VolunteerDashboard() {
  const { user, login, updateProfile, showToast, refreshNotifications } = useAuth();
  const [applications, setApplications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('applications');
  const [editingProfile, setEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    location: '',
    skillsInput: '',
    interests: [],
    bio: '',
  });

  const loadDashboard = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [apps, acts] = await Promise.all([
        voluntraService.getApplicationsForVolunteer(user.id),
        voluntraService.getActivitiesForVolunteer(user.id),
      ]);
      setApplications(apps);
      setActivities(acts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        location: user.location || '',
        skillsInput: (user.skills || []).join(', '),
        interests: user.interests || [],
        bio: user.bio || '',
      });
    }
    loadDashboard();
  }, [user?.id]);

  const handleDemoVolunteer = async () => {
    await login({ email: 'maya.patel@voluntra.org', password: 'Volunteer123!' });
  };

  const upcomingActivities = activities.filter((a) => a.status === 'upcoming');
  const completedActivities = activities.filter((a) => a.status === 'completed');
  const totalHours = completedActivities.reduce(
    (sum, a) => sum + Number(a.hoursCompleted || 0),
    0
  );
  const activeApplications = applications.filter((a) => a.status !== 'cancelled');

  const causeBreakdown = useMemo(() => {
    const totals = {};
    completedActivities.forEach((act) => {
      totals[act.category] = (totals[act.category] || 0) + Number(act.hoursCompleted || 0);
    });
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const maxVal = entries[0]?.[1] || 1;
    return entries.map(([category, hours]) => ({
      category,
      hours,
      pct: Math.round((hours / maxVal) * 100),
    }));
  }, [completedActivities]);

  const badges = useMemo(() => {
    const uniqueCategories = new Set(activities.map((a) => a.category));
    return [
      {
        title: 'First Step',
        unlocked: activeApplications.length >= 1 || completedActivities.length >= 1,
        desc: 'Submitted first application',
      },
      {
        title: '10+ Hours Hero',
        unlocked: totalHours >= 10,
        desc: 'Logged 10+ volunteer hours',
      },
      {
        title: 'Multi-Cause Explorer',
        unlocked: uniqueCategories.size >= 2,
        desc: 'Contributed to 2+ causes',
      },
      {
        title: 'Verified Contributor',
        unlocked: completedActivities.length >= 1,
        desc: 'Completed a verified shift',
      },
    ];
  }, [activeApplications.length, activities, completedActivities.length, totalHours]);

  if (!user || user.role !== 'volunteer') {
    return (
      <div className="min-h-[65vh] bg-cream-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full text-center rounded-3xl border border-cream-300 bg-white p-8 sm:p-10 shadow-elevated space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-teal-700 border border-forest-200">
            <Sparkles className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-forest-950">
              Person&apos;s (Volunteer) Dashboard
            </h1>
            <p className="text-sm text-forest-800/80 leading-relaxed">
              {user?.role === 'organization'
                ? 'You are currently signed in as an Organization. Switch to a Volunteer account to view personal applications, shifts, and impact hours.'
                : 'Sign in as a volunteer to track your applications, upcoming shifts, badges, and volunteer hours.'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleDemoVolunteer}
              className="rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-5 py-3 text-sm font-semibold text-white shadow-soft transition-all"
            >
              Preview with Demo Volunteer
            </button>
            <Link
              to="/login"
              className="rounded-2xl border border-forest-300 bg-cream-50 px-5 py-3 text-sm font-semibold text-forest-900 hover:bg-cream-100"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-2xl border border-cream-300 bg-white px-5 py-3 text-sm font-semibold text-forest-800 hover:bg-cream-100"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleCancelApplication = async (applicationId) => {
    try {
      await voluntraService.cancelApplication(applicationId, user.id);
      showToast('Application cancelled.', 'info');
      await loadDashboard();
      await refreshNotifications(user.id);
    } catch (err) {
      showToast(err.message || 'Could not cancel application.', 'error');
    }
  };

  const handleCompleteActivity = async (activityId) => {
    try {
      await voluntraService.markActivityCompleted(activityId, user.id);
      showToast('Great work! Activity marked as completed and hours logged.', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Could not update activity.', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }
    const skills = profileForm.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await updateProfile({
      fullName: profileForm.fullName,
      phone: profileForm.phone,
      location: profileForm.location,
      skills,
      interests: profileForm.interests,
      bio: profileForm.bio,
    });
    setEditingProfile(false);
  };

  const toggleProfileInterest = (cat) => {
    setProfileForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(cat)
        ? prev.interests.filter((c) => c !== cat)
        : [...prev.interests, cat],
    }));
  };

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const progressGoalHours = 25;
  const progressPct = Math.min(100, Math.round((totalHours / progressGoalHours) * 100));

  return (
    <div className="min-h-screen bg-cream-50 pb-20">
      {/* Modern Header */}
      <section className="bg-gradient-to-b from-forest-50/90 to-cream-50 border-b border-cream-200 pt-10 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand font-display text-xl font-extrabold text-white shadow-soft shrink-0">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white border border-teal-200 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                    Person&apos;s Dashboard
                  </span>
                </div>
                <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-extrabold text-forest-950">
                  Welcome back, {user.fullName}
                </h1>
                <p className="mt-0.5 text-sm text-forest-800/80 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-teal-600" />
                  <span>{user.location || 'Community Member'}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard/organization"
                className="inline-flex items-center gap-2 rounded-2xl border border-cream-300 bg-white px-4 py-3 text-xs sm:text-sm font-semibold text-forest-800 hover:bg-cream-100 transition-colors"
              >
                <Building2 className="h-4 w-4 text-teal-600" />
                <span>Organization View</span>
              </Link>
              <Link
                to="/opportunities"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-5 py-3 text-sm font-semibold text-white shadow-soft"
              >
                <Compass className="h-4 w-4" />
                <span>Find Opportunities</span>
              </Link>
            </div>
          </div>

          {/* Stats Bento Row */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Volunteer Hours
                </span>
                <Clock className="h-5 w-5 text-teal-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-forest-950">
                {totalHours} hrs
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-cream-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-brand transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-forest-700/80">
                {progressPct}% toward {progressGoalHours}-hour milestone
              </p>
            </div>

            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Applied Opportunities
                </span>
                <ClipboardList className="h-5 w-5 text-teal-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-forest-950">
                {activeApplications.length}
              </p>
              <p className="mt-1.5 text-xs text-forest-700/80">Active submissions tracked</p>
            </div>

            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Upcoming Activities
                </span>
                <CalendarCheck2 className="h-5 w-5 text-teal-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-forest-950">
                {upcomingActivities.length}
              </p>
              <p className="mt-1.5 text-xs text-forest-700/80">Confirmed shifts ahead</p>
            </div>

            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Completed Activities
                </span>
                <Award className="h-5 w-5 text-teal-600" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-forest-950">
                {completedActivities.length}
              </p>
              <p className="mt-1.5 text-xs text-forest-700/80">Verified community contributions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Profile + Badges + Cause Breakdown */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Profile Card */}
            <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between border-b border-cream-200 pb-4">
                <h2 className="font-display text-lg font-bold text-forest-950">My Profile</h2>
                {!editingProfile ? (
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="inline-flex items-center gap-1 rounded-xl bg-cream-100 px-3 py-1.5 text-xs font-semibold text-forest-800"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>

              {editingProfile ? (
                <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-700">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-700">
                      Location
                    </label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-700">
                      Skills (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={profileForm.skillsInput}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, skillsInput: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-forest-700">
                      Bio
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase text-forest-700 mb-1.5">
                      Interests
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleProfileInterest(cat)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                            profileForm.interests.includes(cat)
                              ? 'bg-forest-700 text-white border-transparent'
                              : 'bg-cream-50 text-forest-800 border-cream-300'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand py-2.5 text-sm font-semibold text-white"
                  >
                    <Save className="h-4 w-4" />
                    Save Profile
                  </button>
                </form>
              ) : (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="space-y-2 text-forest-800/85">
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-teal-600 shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-teal-600 shrink-0" />
                      <span>{user.phone || 'Not added'}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
                      <span>{user.location || 'Not added'}</span>
                    </p>
                  </div>

                  {user.bio && (
                    <p className="text-xs text-forest-800/75 leading-relaxed bg-cream-50 rounded-2xl p-3 border border-cream-200">
                      {user.bio}
                    </p>
                  )}

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                      Skills
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(user.skills || []).length > 0 ? (
                        user.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-xl bg-forest-50 border border-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-800"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-forest-700/60">No skills added yet.</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                      Areas of Interest
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(user.interests || []).map((interest) => (
                        <span
                          key={interest}
                          className="rounded-xl bg-teal-50 border border-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Impact Badges */}
            <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-forest-950">Impact Badges</h2>
                <Award className="h-5 w-5 text-teal-600" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {badges.map((b) => (
                  <div
                    key={b.title}
                    className={`rounded-2xl border p-3 transition-all ${
                      b.unlocked
                        ? 'border-teal-200 bg-teal-50/70 text-forest-950'
                        : 'border-cream-200 bg-cream-50 text-forest-700/50 opacity-70'
                    }`}
                  >
                    <p className="text-xs font-bold">{b.title}</p>
                    <p className="text-[11px] mt-0.5 leading-snug">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hours by Cause */}
            {causeBreakdown.length > 0 && (
              <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-forest-950">Hours by Cause</h2>
                  <TrendingUp className="h-5 w-5 text-teal-600" />
                </div>
                <div className="space-y-3">
                  {causeBreakdown.map((item) => (
                    <div key={item.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-forest-900">
                        <span>{item.category}</span>
                        <span>{item.hours} hrs</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-cream-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-brand"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Right Column: Tabs for Applications, Upcoming, Completed */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap gap-2 rounded-2xl border border-cream-300 bg-white p-1.5 shadow-soft">
              {[
                { id: 'applications', label: `My Applications (${applications.length})` },
                { id: 'upcoming', label: `Upcoming (${upcomingActivities.length})` },
                { id: 'completed', label: `Completed (${completedActivities.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-gradient-brand text-white shadow-soft'
                      : 'text-forest-800 hover:bg-cream-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-32 rounded-3xl bg-white border border-cream-200 animate-pulse"
                  />
                ))}
              </div>
            ) : activeTab === 'applications' ? (
              applications.length === 0 ? (
                <div className="rounded-3xl border border-cream-300 bg-white p-10 text-center shadow-soft space-y-3">
                  <ClipboardList className="h-10 w-10 text-teal-600 mx-auto" />
                  <h3 className="font-display text-lg font-bold text-forest-950">
                    No applications yet
                  </h3>
                  <p className="text-sm text-forest-800/75">
                    Explore open opportunities and apply to start tracking your volunteering journey.
                  </p>
                  <Link
                    to="/opportunities"
                    className="inline-block rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Explore Opportunities
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-3xl border border-cream-300 bg-white p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-3 py-0.5 text-xs font-bold capitalize ${
                              STATUS_BADGES[app.status] || STATUS_BADGES.pending
                            }`}
                          >
                            {app.status}
                          </span>
                          {app.opportunity && (
                            <span className="text-xs font-semibold text-teal-700">
                              {app.opportunity.category}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-lg font-bold text-forest-950">
                          {app.opportunity?.title || 'Community Opportunity'}
                        </h3>
                        {app.opportunity && (
                          <p className="text-xs text-forest-800/80">
                            {app.opportunity.organizationName} · {app.opportunity.location} ·{' '}
                            {app.opportunity.date} ({app.opportunity.time})
                          </p>
                        )}
                        {app.motivation && (
                          <p className="text-xs italic text-forest-700/80 pt-1">
                            “{app.motivation}”
                          </p>
                        )}
                      </div>

                      {(app.status === 'pending' || app.status === 'accepted') && (
                        <button
                          type="button"
                          onClick={() => handleCancelApplication(app.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 self-start sm:self-center shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Cancel Application
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : activeTab === 'upcoming' ? (
              upcomingActivities.length === 0 ? (
                <div className="rounded-3xl border border-cream-300 bg-white p-10 text-center shadow-soft space-y-3">
                  <CalendarCheck2 className="h-10 w-10 text-teal-600 mx-auto" />
                  <h3 className="font-display text-lg font-bold text-forest-950">
                    No upcoming shifts confirmed
                  </h3>
                  <p className="text-sm text-forest-800/75">
                    Once an organization accepts your application, your upcoming shift appears here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingActivities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-3xl border border-cream-300 bg-white p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-bold text-emerald-800">
                          Confirmed · {act.category}
                        </span>
                        <h3 className="font-display text-lg font-bold text-forest-950">
                          {act.title}
                        </h3>
                        <p className="text-xs text-forest-800/80">
                          {act.organizationName} · Date: {act.activityDate} · {act.hoursCompleted}{' '}
                          hrs
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCompleteActivity(act.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white shadow-soft shrink-0 self-start sm:self-center"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Log Completed
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : completedActivities.length === 0 ? (
              <div className="rounded-3xl border border-cream-300 bg-white p-10 text-center shadow-soft space-y-2">
                <Award className="h-10 w-10 text-teal-600 mx-auto" />
                <h3 className="font-display text-lg font-bold text-forest-950">
                  No completed activities yet
                </h3>
                <p className="text-sm text-forest-800/75">
                  Completed volunteer shifts and verified hours will build your impact record here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-3xl border border-cream-300 bg-white p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-xs font-bold text-teal-800">
                        Completed · {act.category}
                      </span>
                      <h3 className="font-display text-lg font-bold text-forest-950">
                        {act.title}
                      </h3>
                      <p className="text-xs text-forest-800/80">
                        {act.organizationName} · {act.activityDate}
                      </p>
                      {act.impactNote && (
                        <p className="text-xs text-forest-700/80 pt-1">{act.impactNote}</p>
                      )}
                    </div>
                    <div className="rounded-2xl bg-forest-50 border border-forest-100 px-4 py-2 text-center shrink-0 self-start sm:self-center">
                      <p className="font-display text-xl font-extrabold text-forest-950">
                        +{act.hoursCompleted}h
                      </p>
                      <p className="text-[11px] font-semibold text-forest-700">Verified</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
