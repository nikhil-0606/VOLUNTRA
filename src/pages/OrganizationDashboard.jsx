import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  Users,
  CheckCircle2,
  XCircle,
  Building2,
  Calendar,
  MapPin,
  BadgeCheck,
  Award,
  X,
  ClipboardCheck,
  UserCheck,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { voluntraService } from '../services/voluntraService';
import { CATEGORIES } from '../data/seedData';

const EMPTY_OPP_FORM = {
  title: '',
  category: 'Environment',
  location: '',
  date: '2027-01-15',
  time: '09:00 AM - 12:30 PM',
  durationHours: 3.5,
  positionsTotal: 15,
  shortDescription: '',
  fullDescription: '',
  requirementsInput: 'Comfortable shoes, Reusable water bottle',
};

export default function OrganizationDashboard() {
  const { user, login, showToast, refreshNotifications } = useAuth();
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('opportunities');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appSearch, setAppSearch] = useState('');

  const [showOppModal, setShowOppModal] = useState(false);
  const [editingOppId, setEditingOppId] = useState(null);
  const [oppForm, setOppForm] = useState(EMPTY_OPP_FORM);
  const [oppErrors, setOppErrors] = useState({});

  const [showOrgForm, setShowOrgForm] = useState(false);
  const [orgForm, setOrgForm] = useState({
    name: '',
    tagline: '',
    description: '',
    email: '',
    phone: '',
    location: '',
    focusAreas: ['Community Development'],
  });

  const loadData = async () => {
    if (!user || user.role !== 'organization') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [myOrgs, allOpps, myApps] = await Promise.all([
        voluntraService.getOrganizationsByOwner(user.id),
        voluntraService.getOpportunities(),
        voluntraService.getApplicationsForOrganizationOwner(user.id),
      ]);
      setOrganizations(myOrgs);
      const myOrgIds = new Set(myOrgs.map((o) => o.id));
      if (!selectedOrgId && myOrgs.length > 0) {
        setSelectedOrgId(myOrgs[0].id);
      }
      setOpportunities(allOpps.filter((o) => myOrgIds.has(o.organizationId)));
      setApplications(myApps);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id, user?.role]);

  const handleDemoOrganization = async () => {
    await login({ email: 'connect@greenroots.org', password: 'OrgDemo123!' });
  };

  const filteredApplications = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((a) => {
      if (appStatusFilter !== 'all' && a.status !== appStatusFilter) return false;
      if (q) {
        const hay = `${a.volunteer?.fullName || ''} ${a.volunteer?.email || ''} ${
          a.opportunity?.title || ''
        } ${(a.volunteer?.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, appStatusFilter, appSearch]);

  if (!user || user.role !== 'organization') {
    return (
      <div className="min-h-[65vh] bg-cream-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full text-center rounded-3xl border border-cream-300 bg-white p-8 sm:p-10 shadow-elevated space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-200">
            <Building2 className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-forest-950">
              Organization &amp; NGO Dashboard
            </h1>
            <p className="text-sm text-forest-800/80 leading-relaxed">
              {user?.role === 'volunteer'
                ? 'You are currently signed in as a Volunteer. Switch to an Organization account to publish drives, review applicants, and track volunteer participation.'
                : 'Sign in with an organization account or register your NGO to publish opportunities and manage volunteer rosters.'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleDemoOrganization}
              className="rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-5 py-3 text-sm font-semibold text-white shadow-soft transition-all"
            >
              Preview with Demo Organization
            </button>
            <Link
              to="/login"
              className="rounded-2xl border border-forest-300 bg-cream-50 px-5 py-3 text-sm font-semibold text-forest-900 hover:bg-cream-100"
            >
              Sign In
            </Link>
            <Link
              to="/register?role=organization"
              className="rounded-2xl border border-cream-300 bg-white px-5 py-3 text-sm font-semibold text-forest-800 hover:bg-cream-100"
            >
              Register NGO
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingOppId(null);
    setOppForm({
      ...EMPTY_OPP_FORM,
      location: organizations[0]?.location || user.location || '',
    });
    setOppErrors({});
    setShowOppModal(true);
  };

  const openEditModal = (opp) => {
    setEditingOppId(opp.id);
    setOppForm({
      title: opp.title,
      category: opp.category,
      location: opp.location,
      date: opp.date,
      time: opp.time,
      durationHours: opp.durationHours,
      positionsTotal: opp.positionsTotal,
      shortDescription: opp.shortDescription,
      fullDescription: opp.fullDescription || opp.shortDescription,
      requirementsInput: (opp.requirements || []).join(', '),
    });
    setOppErrors({});
    setShowOppModal(true);
  };

  const validateOpp = () => {
    const e = {};
    if (!oppForm.title.trim()) e.title = 'Title is required.';
    if (!oppForm.location.trim()) e.location = 'Location is required.';
    if (!oppForm.date) e.date = 'Date is required.';
    if (!oppForm.time.trim()) e.time = 'Time is required.';
    if (Number(oppForm.positionsTotal) < 1) e.positionsTotal = 'At least 1 position required.';
    if (oppForm.shortDescription.trim().length < 15) {
      e.shortDescription = 'Short description must be at least 15 characters.';
    }
    setOppErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSaveOpportunity = async (e) => {
    e.preventDefault();
    if (!validateOpp()) return;
    const targetOrgId = selectedOrgId || organizations[0]?.id;
    if (!targetOrgId) {
      showToast('Please register an organization profile first.', 'error');
      return;
    }

    const requirements = oppForm.requirementsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingOppId) {
        await voluntraService.updateOpportunity(editingOppId, {
          title: oppForm.title,
          category: oppForm.category,
          location: oppForm.location,
          date: oppForm.date,
          time: oppForm.time,
          durationHours: Number(oppForm.durationHours),
          positionsTotal: Number(oppForm.positionsTotal),
          shortDescription: oppForm.shortDescription,
          fullDescription: oppForm.fullDescription || oppForm.shortDescription,
          requirements,
        });
        showToast('Opportunity updated successfully.', 'success');
      } else {
        await voluntraService.createOpportunity({
          organizationId: targetOrgId,
          title: oppForm.title,
          category: oppForm.category,
          location: oppForm.location,
          date: oppForm.date,
          time: oppForm.time,
          durationHours: Number(oppForm.durationHours),
          positionsTotal: Number(oppForm.positionsTotal),
          shortDescription: oppForm.shortDescription,
          fullDescription: oppForm.fullDescription || oppForm.shortDescription,
          requirements,
        });
        showToast('New volunteering opportunity published!', 'success');
      }
      setShowOppModal(false);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not save opportunity.', 'error');
    }
  };

  const handleDeleteOpportunity = async (oppId) => {
    await voluntraService.deleteOpportunity(oppId);
    showToast('Opportunity deleted.', 'info');
    await loadData();
  };

  const handleToggleOppStatus = async (opp) => {
    const nextStatus = opp.status === 'open' ? 'closed' : 'open';
    await voluntraService.updateOpportunity(opp.id, { status: nextStatus });
    showToast(`Opportunity marked as ${nextStatus}.`, 'info');
    await loadData();
  };

  const handleApplicationDecision = async (applicationId, nextStatus) => {
    try {
      await voluntraService.updateApplicationStatus(applicationId, nextStatus);
      showToast(`Application marked as ${nextStatus}.`, 'success');
      await loadData();
      await refreshNotifications(user.id);
    } catch (err) {
      showToast(err.message || 'Could not update application status.', 'error');
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    if (!orgForm.name.trim() || !orgForm.location.trim() || !orgForm.description.trim()) {
      showToast('Please fill in organization name, location, and description.', 'error');
      return;
    }
    const created = await voluntraService.createOrganizationForUser(user.id, {
      ...orgForm,
      email: orgForm.email || user.email,
      phone: orgForm.phone || user.phone,
    });
    setSelectedOrgId(created.id);
    setShowOrgForm(false);
    setOrgForm({
      name: '',
      tagline: '',
      description: '',
      email: '',
      phone: '',
      location: '',
      focusAreas: ['Community Development'],
    });
    showToast(`${created.name} added to your organization hub!`, 'success');
    await loadData();
  };

  const pendingAppsCount = applications.filter((a) => a.status === 'pending').length;
  const participantApps = applications.filter(
    (a) => a.status === 'accepted' || a.status === 'completed'
  );
  const openSpots = opportunities.reduce((sum, o) => sum + Number(o.positionsAvailable || 0), 0);
  const mobilizedHours = participantApps.reduce(
    (sum, a) => sum + Number(a.opportunity?.durationHours || 3),
    0
  );

  return (
    <div className="min-h-screen bg-cream-50 pb-20">
      {/* Header */}
      <section className="bg-gradient-to-b from-forest-50/90 to-cream-50 border-b border-cream-200 pt-10 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-teal-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-800">
                <Building2 className="h-3.5 w-3.5 text-teal-600" />
                Organization Dashboard
              </span>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-forest-950">
                {organizations[0]?.name || user.fullName}
              </h1>
              <div className="mt-1.5 text-sm text-forest-800/80 flex flex-wrap items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-teal-600" />
                <span>Coordinator: {user.fullName}</span>
                {organizations.length > 1 && (
                  <select
                    aria-label="Select active organization"
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                    className="ml-1 rounded-xl border border-cream-300 bg-white px-2.5 py-1 text-xs font-semibold text-forest-900"
                  >
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard/volunteer"
                className="inline-flex items-center gap-2 rounded-2xl border border-cream-300 bg-white px-4 py-3 text-xs sm:text-sm font-semibold text-forest-800 hover:bg-cream-100"
              >
                <UserCheck className="h-4 w-4 text-teal-600" />
                <span>Person&apos;s View</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowOrgForm((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-2xl border border-forest-300 bg-white px-4 py-3 text-sm font-semibold text-forest-900 hover:bg-cream-100"
              >
                <Building2 className="h-4 w-4 text-teal-600" />
                <span>{showOrgForm ? 'Close Org Form' : 'Add Organization'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-5 py-3 text-sm font-semibold text-white shadow-soft"
              >
                <Plus className="h-4.5 w-4.5" />
                <span>Create Opportunity</span>
              </button>
            </div>
          </div>

          {/* Stats Bento */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                Active Opportunities
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-forest-950">
                {opportunities.length}
              </p>
              <p className="mt-1 text-xs text-forest-700/80">{openSpots} open volunteer spots</p>
            </div>
            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                Pending Applications
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-amber-600">
                {pendingAppsCount}
              </p>
              <p className="mt-1 text-xs text-forest-700/80">Awaiting coordinator review</p>
            </div>
            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                Confirmed Volunteers
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-emerald-700">
                {participantApps.length}
              </p>
              <p className="mt-1 text-xs text-forest-700/80">Accepted &amp; completed shifts</p>
            </div>
            <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
              <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                Hours Mobilized
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold text-forest-950">
                {mobilizedHours} hrs
              </p>
              <p className="mt-1 text-xs text-forest-700/80">
                Across {organizations.length} organization{organizations.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {showOrgForm && (
          <form
            onSubmit={handleCreateOrg}
            className="rounded-3xl border border-teal-200 bg-white p-6 shadow-elevated space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-forest-950">
              Register Another Organization / Chapter
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Organization Name *"
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                className="rounded-xl border border-cream-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Location (e.g., Austin, TX) *"
                value={orgForm.location}
                onChange={(e) => setOrgForm({ ...orgForm, location: e.target.value })}
                className="rounded-xl border border-cream-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Tagline"
                value={orgForm.tagline}
                onChange={(e) => setOrgForm({ ...orgForm, tagline: e.target.value })}
                className="rounded-xl border border-cream-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Organization mission & description *"
              value={orgForm.description}
              onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })}
              className="w-full rounded-xl border border-cream-300 px-3.5 py-2.5 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOrgForm(false)}
                className="rounded-xl border border-cream-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-gradient-brand px-5 py-2 text-xs font-semibold text-white"
              >
                Save Organization
              </button>
            </div>
          </form>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-cream-300 bg-white p-1.5 shadow-soft max-w-2xl">
          {[
            { id: 'opportunities', label: `Opportunities (${opportunities.length})` },
            { id: 'applications', label: `Applications (${applications.length})` },
            { id: 'participation', label: `Participation (${participantApps.length})` },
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
          <div className="h-48 rounded-3xl bg-white border border-cream-200 animate-pulse" />
        ) : activeTab === 'opportunities' ? (
          opportunities.length === 0 ? (
            <div className="rounded-3xl border border-cream-300 bg-white p-12 text-center shadow-soft space-y-3">
              <Calendar className="h-10 w-10 text-teal-600 mx-auto" />
              <h2 className="font-display text-xl font-bold text-forest-950">
                No volunteering opportunities posted yet
              </h2>
              <p className="text-sm text-forest-800/75">
                Create your first opportunity so local volunteers can discover and apply.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white"
              >
                Create Opportunity
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {opportunities.map((opp) => {
                const filled = Math.max(0, opp.positionsTotal - opp.positionsAvailable);
                const fillPct = Math.min(100, Math.round((filled / opp.positionsTotal) * 100));
                return (
                  <div
                    key={opp.id}
                    className="rounded-3xl border border-cream-300 bg-white p-6 shadow-soft flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-forest-50 border border-forest-200 px-3 py-0.5 text-xs font-bold text-forest-800">
                          {opp.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleOppStatus(opp)}
                          className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize border ${
                            opp.status === 'open'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-stone-100 text-stone-700 border-stone-200'
                          }`}
                        >
                          {opp.status}
                        </button>
                      </div>
                      <h3 className="font-display text-lg font-bold text-forest-950">
                        {opp.title}
                      </h3>
                      <p className="text-xs text-forest-800/80 line-clamp-2">
                        {opp.shortDescription}
                      </p>
                      <p className="text-xs font-medium text-forest-700 flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-teal-600" />
                          {opp.location}
                        </span>
                        <span>
                          {opp.date} · {opp.time}
                        </span>
                      </p>

                      {/* Fill-Rate Progress Bar */}
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-forest-700">
                          <span>
                            Capacity: {filled} / {opp.positionsTotal} filled
                          </span>
                          <span className="text-teal-700">{opp.positionsAvailable} open</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-cream-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-brand transition-all duration-500"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-cream-200 pt-4">
                      <button
                        type="button"
                        onClick={() => openEditModal(opp)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOpportunity(opp.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === 'applications' ? (
          <div className="space-y-4">
            {/* Applicant Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 shadow-soft">
              <div className="flex flex-wrap gap-1.5">
                {['all', 'pending', 'accepted', 'completed', 'rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAppStatusFilter(st)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                      appStatusFilter === st
                        ? 'bg-gradient-brand text-white'
                        : 'bg-cream-100 text-forest-800 hover:bg-cream-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="relative sm:w-64">
                <Search className="h-4 w-4 text-forest-600/70 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search applicants or skills..."
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/70 pl-9 pr-3 py-1.5 text-xs text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {filteredApplications.length === 0 ? (
              <div className="rounded-3xl border border-cream-300 bg-white p-12 text-center shadow-soft space-y-2">
                <Users className="h-10 w-10 text-teal-600 mx-auto" />
                <h2 className="font-display text-xl font-bold text-forest-950">
                  No matching applications
                </h2>
                <p className="text-sm text-forest-800/75">
                  Try another status filter or wait for volunteers to apply to your opportunities.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-3xl border border-cream-300 bg-white p-5 sm:p-6 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize border ${
                            app.status === 'accepted'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : app.status === 'completed'
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : app.status === 'rejected' || app.status === 'cancelled'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {app.status}
                        </span>
                        <span className="text-xs font-semibold text-forest-700">
                          {app.opportunity?.title || 'Opportunity'}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-forest-950">
                        {app.volunteer?.fullName || 'Volunteer Applicant'}
                      </h3>
                      <p className="text-xs text-forest-800/80">
                        {app.volunteer?.email} · {app.volunteer?.phone} · {app.volunteer?.location}
                      </p>
                      {app.volunteer?.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {app.volunteer.skills.map((sk) => (
                            <span
                              key={sk}
                              className="rounded-lg bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-800"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                      {app.motivation && (
                        <p className="text-xs italic text-forest-700/85 pt-1">
                          “{app.motivation}”
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {app.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApplicationDecision(app.id, 'accepted')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplicationDecision(app.id, 'rejected')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 py-2 text-xs font-semibold text-rose-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                      {app.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => handleApplicationDecision(app.id, 'completed')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white"
                        >
                          <Award className="h-3.5 w-3.5" />
                          Verify Completion
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : participantApps.length === 0 ? (
          <div className="rounded-3xl border border-cream-300 bg-white p-12 text-center shadow-soft space-y-2">
            <ClipboardCheck className="h-10 w-10 text-teal-600 mx-auto" />
            <h2 className="font-display text-xl font-bold text-forest-950">
              No confirmed participants yet
            </h2>
            <p className="text-sm text-forest-800/75">
              Accepted volunteers and verified shift completions appear here for roster tracking.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl border border-cream-300 bg-white overflow-hidden shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-cream-100 text-xs font-bold uppercase tracking-wider text-forest-800 border-b border-cream-200">
                  <tr>
                    <th className="px-6 py-3.5">Volunteer</th>
                    <th className="px-6 py-3.5">Opportunity</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Hours</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {participantApps.map((item) => (
                    <tr key={item.id} className="hover:bg-cream-50/70">
                      <td className="px-6 py-4 font-semibold text-forest-950">
                        {item.volunteer?.fullName}
                        <span className="block text-xs font-normal text-forest-700/80">
                          {item.volunteer?.email}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-forest-900">{item.opportunity?.title}</td>
                      <td className="px-6 py-4 text-forest-800/80">{item.opportunity?.date}</td>
                      <td className="px-6 py-4 font-semibold text-forest-900">
                        {item.opportunity?.durationHours || 3} hrs
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                            item.status === 'completed'
                              ? 'bg-teal-50 text-teal-800'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Create / Edit Opportunity Modal */}
      {showOppModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-2xl rounded-3xl border border-cream-300 bg-cream-50 p-6 sm:p-8 shadow-elevated my-8">
            <button
              type="button"
              onClick={() => setShowOppModal(false)}
              aria-label="Close opportunity modal"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-forest-900 shadow-soft"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <h2 className="font-display text-2xl font-bold text-forest-950">
              {editingOppId ? 'Edit Volunteering Opportunity' : 'Create Volunteering Opportunity'}
            </h2>

            <form onSubmit={handleSaveOpportunity} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-forest-800">Title *</label>
                <input
                  type="text"
                  value={oppForm.title}
                  onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })}
                  placeholder="Community Garden Harvest & Soil Prep"
                  className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm"
                />
                {oppErrors.title && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{oppErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Category *
                  </label>
                  <select
                    value={oppForm.category}
                    onChange={(e) => setOppForm({ ...oppForm, category: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Location *
                  </label>
                  <input
                    type="text"
                    value={oppForm.location}
                    onChange={(e) => setOppForm({ ...oppForm, location: e.target.value })}
                    placeholder="Austin, TX"
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm"
                  />
                  {oppErrors.location && (
                    <p className="mt-1 text-xs font-semibold text-rose-600">{oppErrors.location}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={oppForm.date}
                    onChange={(e) => setOppForm({ ...oppForm, date: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Time *
                  </label>
                  <input
                    type="text"
                    value={oppForm.time}
                    onChange={(e) => setOppForm({ ...oppForm, time: e.target.value })}
                    placeholder="09:00 AM - 12:30 PM"
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Positions *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={oppForm.positionsTotal}
                    onChange={(e) => setOppForm({ ...oppForm, positionsTotal: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-forest-800">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  value={oppForm.shortDescription}
                  onChange={(e) => setOppForm({ ...oppForm, shortDescription: e.target.value })}
                  placeholder="Briefly summarize what volunteers will do and the impact..."
                  className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm"
                />
                {oppErrors.shortDescription && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">
                    {oppErrors.shortDescription}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-forest-800">
                  Full Details
                </label>
                <textarea
                  rows={3}
                  value={oppForm.fullDescription}
                  onChange={(e) => setOppForm({ ...oppForm, fullDescription: e.target.value })}
                  placeholder="Provide arrival instructions, training provided, and schedule..."
                  className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Duration (Hours)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={oppForm.durationHours}
                    onChange={(e) => setOppForm({ ...oppForm, durationHours: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-forest-800">
                    Requirements (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={oppForm.requirementsInput}
                    onChange={(e) =>
                      setOppForm({ ...oppForm, requirementsInput: e.target.value })
                    }
                    className="mt-1 w-full rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOppModal(false)}
                  className="rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-forest-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-brand px-6 py-2.5 text-sm font-semibold text-white shadow-soft"
                >
                  {editingOppId ? 'Update Opportunity' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
