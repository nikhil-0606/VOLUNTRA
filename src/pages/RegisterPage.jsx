import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  UserPlus,
  Building2,
  CheckCircle2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { registerVolunteer, registerOrganization } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'organization' ? 'organization' : 'volunteer';

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState({});

  const [volForm, setVolForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    location: '',
    skillsInput: '',
    interests: ['Education', 'Environment'],
  });

  const [orgForm, setOrgForm] = useState({
    contactName: '',
    organizationName: '',
    tagline: '',
    description: '',
    email: '',
    phone: '',
    password: '',
    location: '',
    website: '',
    focusAreas: ['Environment', 'Community Development'],
  });

  const toggleInterest = (category, target) => {
    if (target === 'volunteer') {
      setVolForm((prev) => ({
        ...prev,
        interests: prev.interests.includes(category)
          ? prev.interests.filter((c) => c !== category)
          : [...prev.interests, category],
      }));
    } else {
      setOrgForm((prev) => ({
        ...prev,
        focusAreas: prev.focusAreas.includes(category)
          ? prev.focusAreas.filter((c) => c !== category)
          : [...prev.focusAreas, category],
      }));
    }
  };

  const validateVolunteer = () => {
    const e = {};
    if (!volForm.fullName.trim()) e.fullName = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(volForm.email.trim())) {
      e.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s().-]{7,20}$/.test(volForm.phone.trim())) {
      e.phone = 'Please enter a valid phone number.';
    }
    if (volForm.password.length < 6) {
      e.password = 'Password must be at least 6 characters.';
    }
    if (!volForm.location.trim()) e.location = 'City or location is required.';
    if (!volForm.skillsInput.trim()) e.skillsInput = 'Add at least one skill (e.g., Teaching, First Aid).';
    if (volForm.interests.length === 0) e.interests = 'Select at least one area of interest.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateOrganization = () => {
    const e = {};
    if (!orgForm.contactName.trim()) e.contactName = 'Coordinator full name is required.';
    if (!orgForm.organizationName.trim()) e.organizationName = 'Organization name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orgForm.email.trim())) {
      e.email = 'Please enter a valid organization email.';
    }
    if (!/^[+\d\s().-]{7,20}$/.test(orgForm.phone.trim())) {
      e.phone = 'Please enter a valid phone number.';
    }
    if (orgForm.password.length < 6) {
      e.password = 'Password must be at least 6 characters.';
    }
    if (!orgForm.location.trim()) e.location = 'Location is required.';
    if (orgForm.description.trim().length < 15) {
      e.description = 'Describe your mission in at least 15 characters.';
    }
    if (orgForm.focusAreas.length === 0) e.focusAreas = 'Select at least one focus area.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    if (role === 'volunteer') {
      if (!validateVolunteer()) return;
      setSubmitting(true);
      try {
        const skills = volForm.skillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        await registerVolunteer({
          fullName: volForm.fullName,
          email: volForm.email,
          phone: volForm.phone,
          password: volForm.password,
          location: volForm.location,
          skills,
          interests: volForm.interests,
        });
        setSuccessMessage('Registration successful! Taking you to your Volunteer Dashboard...');
        setTimeout(() => navigate('/dashboard/volunteer'), 900);
      } catch (err) {
        setErrors({ form: err.message });
      } finally {
        setSubmitting(false);
      }
    } else {
      if (!validateOrganization()) return;
      setSubmitting(true);
      try {
        await registerOrganization(orgForm);
        setSuccessMessage('Organization registered! Taking you to your Organization Dashboard...');
        setTimeout(() => navigate('/dashboard/organization'), 900);
      } catch (err) {
        setErrors({ form: err.message });
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 border border-forest-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-forest-800">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            Join Voluntra
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-forest-950">
            Create your account
          </h1>
          <p className="text-sm text-forest-800/80">
            Register as a volunteer to join drives, or onboard your nonprofit organization.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-cream-300 bg-white p-1.5 shadow-soft">
          <button
            type="button"
            onClick={() => {
              setRole('volunteer');
              setErrors({});
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
              role === 'volunteer'
                ? 'bg-gradient-brand text-white shadow-soft'
                : 'text-forest-800 hover:bg-cream-100'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Volunteer
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('organization');
              setErrors({});
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
              role === 'organization'
                ? 'bg-gradient-brand text-white shadow-soft'
                : 'text-forest-800 hover:bg-cream-100'
            }`}
          >
            <Building2 className="h-4 w-4" />
            Organization / NGO
          </button>
        </div>

        <div className="rounded-3xl border border-cream-300 bg-white p-6 sm:p-9 shadow-elevated">
          {successMessage ? (
            <div className="py-10 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="font-display text-2xl font-bold text-forest-950">
                Welcome to Voluntra!
              </h2>
              <p className="text-sm text-forest-800/85">{successMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {role === 'volunteer' ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vol-name" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Full Name *
                      </label>
                      <input
                        id="vol-name"
                        type="text"
                        value={volForm.fullName}
                        onChange={(e) => setVolForm({ ...volForm, fullName: e.target.value })}
                        placeholder="Jordan Taylor"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.fullName && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label htmlFor="vol-email" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Email *
                      </label>
                      <input
                        id="vol-email"
                        type="email"
                        value={volForm.email}
                        onChange={(e) => setVolForm({ ...volForm, email: e.target.value })}
                        placeholder="jordan@example.com"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.email && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vol-phone" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Phone Number *
                      </label>
                      <input
                        id="vol-phone"
                        type="tel"
                        value={volForm.phone}
                        onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })}
                        placeholder="+1 (512) 555-0190"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.phone && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.phone}</p>}
                    </div>

                    <div>
                      <label htmlFor="vol-location" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Location *
                      </label>
                      <input
                        id="vol-location"
                        type="text"
                        value={volForm.location}
                        onChange={(e) => setVolForm({ ...volForm, location: e.target.value })}
                        placeholder="Austin, TX"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.location && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.location}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="vol-password" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      Password *
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="vol-password"
                        type={showPassword ? 'text' : 'password'}
                        value={volForm.password}
                        onChange={(e) => setVolForm({ ...volForm, password: e.target.value })}
                        placeholder="At least 6 characters"
                        className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-4 pr-11 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-700/70 hover:text-forest-950 p-1"
                      >
                        {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                      </button>
                    </div>
                    {errors.password && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.password}</p>}
                  </div>

                  <div>
                    <label htmlFor="vol-skills" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      Skills (comma-separated) *
                    </label>
                    <input
                      id="vol-skills"
                      type="text"
                      value={volForm.skillsInput}
                      onChange={(e) => setVolForm({ ...volForm, skillsInput: e.target.value })}
                      placeholder="First Aid, Mentoring, Photography, Event Setup"
                      className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                    {errors.skillsInput && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.skillsInput}</p>}
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      Areas of Interest *
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => {
                        const selected = volForm.interests.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleInterest(cat, 'volunteer')}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                              selected
                                ? 'bg-gradient-brand text-white border-transparent shadow-soft'
                                : 'bg-cream-50 text-forest-800 border-cream-300 hover:border-teal-400'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                    {errors.interests && <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.interests}</p>}
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="org-name" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Organization Name *
                      </label>
                      <input
                        id="org-name"
                        type="text"
                        value={orgForm.organizationName}
                        onChange={(e) => setOrgForm({ ...orgForm, organizationName: e.target.value })}
                        placeholder="Oakwood Community Trust"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.organizationName && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.organizationName}</p>}
                    </div>

                    <div>
                      <label htmlFor="org-contact" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Coordinator Full Name *
                      </label>
                      <input
                        id="org-contact"
                        type="text"
                        value={orgForm.contactName}
                        onChange={(e) => setOrgForm({ ...orgForm, contactName: e.target.value })}
                        placeholder="Samira Chen"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.contactName && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.contactName}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="org-email" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Official Email *
                      </label>
                      <input
                        id="org-email"
                        type="email"
                        value={orgForm.email}
                        onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
                        placeholder="team@organization.org"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.email && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="org-phone" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Phone Number *
                      </label>
                      <input
                        id="org-phone"
                        type="tel"
                        value={orgForm.phone}
                        onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                        placeholder="+1 (512) 555-0144"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.phone && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.phone}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="org-location" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Primary Location *
                      </label>
                      <input
                        id="org-location"
                        type="text"
                        value={orgForm.location}
                        onChange={(e) => setOrgForm({ ...orgForm, location: e.target.value })}
                        placeholder="Austin, TX"
                        className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                      />
                      {errors.location && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.location}</p>}
                    </div>

                    <div>
                      <label htmlFor="org-password" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                        Password *
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="org-password"
                          type={showPassword ? 'text' : 'password'}
                          value={orgForm.password}
                          onChange={(e) => setOrgForm({ ...orgForm, password: e.target.value })}
                          placeholder="At least 6 characters"
                          className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-4 pr-11 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-700/70 hover:text-forest-950 p-1"
                        >
                          {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                        </button>
                      </div>
                      {errors.password && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.password}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="org-desc" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      About Your Organization *
                    </label>
                    <textarea
                      id="org-desc"
                      rows={3}
                      value={orgForm.description}
                      onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })}
                      placeholder="Share your mission, communities served, and volunteer programs..."
                      className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                    {errors.description && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.description}</p>}
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                      Focus Areas *
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => {
                        const selected = orgForm.focusAreas.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleInterest(cat, 'organization')}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                              selected
                                ? 'bg-gradient-brand text-white border-transparent shadow-soft'
                                : 'bg-cream-50 text-forest-800 border-cream-300 hover:border-teal-400'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                    {errors.focusAreas && <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.focusAreas}</p>}
                  </div>
                </>
              )}

              {errors.form && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
                >
                  {errors.form}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-6 py-3.5 text-sm font-semibold text-white shadow-soft hover:shadow-glow transition-all disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {submitting
                    ? 'Creating account...'
                    : role === 'volunteer'
                    ? 'Create Volunteer Account'
                    : 'Register Organization'}
                </span>
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-forest-800/80">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-teal-700 hover:text-teal-900 underline underline-offset-4">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
