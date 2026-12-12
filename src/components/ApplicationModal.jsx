import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Users,
  BadgeCheck,
  CheckCircle2,
  Building2,
  LogIn,
  UserPlus,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { voluntraService } from '../services/voluntraService';

export default function ApplicationModal({
  opportunity,
  existingApplication,
  onClose,
  onApplied,
}) {
  const { user, showToast, refreshNotifications } = useAuth();
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!opportunity) return null;

  const isAlreadyApplied =
    existingApplication && existingApplication.status !== 'cancelled';

  const formattedDate = new Date(`${opportunity.date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    if (!user) return;
    setSubmitting(true);
    try {
      await voluntraService.applyToOpportunity({
        opportunityId: opportunity.id,
        volunteerId: user.id,
        motivation,
      });
      setSubmitted(true);
      await refreshNotifications(user.id);
      showToast(`Application submitted for "${opportunity.title}"!`, 'success');
      if (onApplied) onApplied();
    } catch (err) {
      setError(err.message || 'Could not submit application.');
      showToast(err.message || 'Could not submit application.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-opportunity-title"
    >
      <div className="relative w-full max-w-2xl rounded-3xl border border-cream-300 bg-cream-50 shadow-elevated overflow-hidden my-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-forest-950 shadow-soft hover:bg-white transition-colors"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="relative h-52 w-full bg-cream-200">
          <img
            src={opportunity.imageUrl}
            alt={opportunity.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/75 via-forest-950/20 to-transparent" />
          <div className="absolute bottom-4 left-6 right-12 text-cream-50">
            <span className="inline-block rounded-full bg-teal-500/90 px-3 py-0.5 text-xs font-semibold text-white">
              {opportunity.category}
            </span>
            <h2
              id="modal-opportunity-title"
              className="mt-2 font-display text-xl sm:text-2xl font-bold leading-tight"
            >
              {opportunity.title}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-teal-700">
              <Building2 className="h-4.5 w-4.5" />
              <span>{opportunity.organizationName}</span>
              {opportunity.organizationVerified && (
                <BadgeCheck className="h-4 w-4 text-teal-600" />
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 border border-forest-200 px-3 py-1 text-xs font-semibold text-forest-800">
              <Users className="h-3.5 w-3.5 text-teal-600" />
              {opportunity.positionsAvailable} spots open
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium text-forest-900">
            <div className="flex items-center gap-2 rounded-2xl bg-white border border-cream-200 p-3">
              <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
              <span>{opportunity.location}</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white border border-cream-200 p-3">
              <Calendar className="h-4 w-4 text-teal-600 shrink-0" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white border border-cream-200 p-3">
              <Clock className="h-4 w-4 text-teal-600 shrink-0" />
              <span>{opportunity.time}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-forest-950">About this Opportunity</h3>
            <p className="text-sm text-forest-800/85 leading-relaxed">
              {opportunity.fullDescription || opportunity.shortDescription}
            </p>
          </div>

          {opportunity.requirements?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-700">
                What to Bring / Requirements
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {opportunity.requirements.map((req) => (
                  <span
                    key={req}
                    className="rounded-xl bg-white border border-cream-300 px-3 py-1 text-xs font-medium text-forest-800"
                  >
                    {req}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action section based on auth & application state */}
          {submitted ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <div>
                <h3 className="font-display text-lg font-bold text-emerald-950">
                  Application Confirmed!
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  Your application has been sent to {opportunity.organizationName} and added to your Volunteer Dashboard.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link
                  to="/dashboard/volunteer"
                  onClick={onClose}
                  className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
                >
                  View in Dashboard
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900"
                >
                  Keep Exploring
                </button>
              </div>
            </div>
          ) : !user ? (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 space-y-3">
              <p className="text-sm font-semibold text-forest-950">
                Sign in or create a free volunteer account to apply
              </p>
              <p className="text-xs text-forest-800/80">
                Your profile helps organizations coordinate shifts and track your verified impact hours.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to={`/login?redirect=${encodeURIComponent('/opportunities')}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
                >
                  <LogIn className="h-4 w-4" />
                  Login to Apply
                </Link>
                <Link
                  to="/register"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-xl border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-cream-100"
                >
                  <UserPlus className="h-4 w-4" />
                  Create Volunteer Account
                </Link>
              </div>
            </div>
          ) : user.role === 'organization' ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              You are currently signed in with an <strong>Organization account</strong>. Switch to a volunteer account to submit applications, or manage your postings in your Organization Dashboard.
            </div>
          ) : isAlreadyApplied ? (
            <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-forest-950">
                  You already applied to this opportunity
                </p>
                <p className="text-xs text-forest-800/80 mt-0.5 capitalize">
                  Current status: <strong>{existingApplication.status}</strong>
                </p>
              </div>
              <Link
                to="/dashboard/volunteer"
                onClick={onClose}
                className="rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white"
              >
                Manage in Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-3 pt-1">
              <div>
                <label
                  htmlFor="apply-motivation"
                  className="block text-xs font-bold uppercase tracking-wider text-forest-800"
                >
                  Short Note to Organizer (Optional)
                </label>
                <textarea
                  id="apply-motivation"
                  rows={3}
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder="Share relevant experience, skills, or why you're excited to join..."
                  className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-white px-4 py-3 text-sm text-forest-950 placeholder:text-forest-700/45 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-forest-800 hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || opportunity.positionsAvailable <= 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand hover:bg-gradient-brand-hover px-6 py-2.5 text-sm font-semibold text-white shadow-soft disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{submitting ? 'Submitting...' : 'Confirm Application'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
