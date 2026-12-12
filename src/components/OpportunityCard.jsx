import React from 'react';
import { Calendar, Clock, MapPin, Users, BadgeCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CATEGORY_META } from '../data/seedData';

export default function OpportunityCard({
  opportunity,
  applicationStatus,
  onApplyClick,
  userRole,
}) {
  const categoryStyle =
    CATEGORY_META[opportunity.category]?.color ||
    'bg-forest-50 text-forest-800 border-forest-200';

  const isApplied = applicationStatus && applicationStatus !== 'cancelled';
  const isFull = opportunity.positionsAvailable <= 0;

  const formattedDate = new Date(`${opportunity.date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const statusBadgeMap = {
    pending: { label: 'Applied · Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    accepted: { label: 'Accepted', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    completed: { label: 'Completed', cls: 'bg-teal-50 text-teal-800 border-teal-200' },
    rejected: { label: 'Not Selected', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-cream-300/80 bg-white shadow-soft hover:shadow-elevated hover:-translate-y-1 transition-all duration-300">
      <div className="relative h-48 overflow-hidden bg-cream-200">
        <img
          src={opportunity.imageUrl}
          alt={opportunity.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/60 via-transparent to-transparent" />
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm ${categoryStyle}`}
          >
            {opportunity.category}
          </span>
        </div>
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-cream-50">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-forest-950/65 backdrop-blur-md px-2.5 py-1 rounded-full">
            <Users className="h-3.5 w-3.5 text-teal-300" />
            {isFull
              ? 'Spots filled'
              : `${opportunity.positionsAvailable} of ${opportunity.positionsTotal} spots left`}
          </span>
          <span className="text-xs font-medium bg-forest-950/65 backdrop-blur-md px-2.5 py-1 rounded-full">
            {opportunity.durationHours}h shift
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
          <span>{opportunity.organizationName}</span>
          {opportunity.organizationVerified && (
            <BadgeCheck className="h-4 w-4 text-teal-600 shrink-0" aria-label="Verified organization" />
          )}
        </div>

        <h3 className="mt-2 font-display text-lg font-bold text-forest-950 leading-snug group-hover:text-forest-700 transition-colors">
          {opportunity.title}
        </h3>

        <p className="mt-2.5 text-sm text-forest-800/80 leading-relaxed line-clamp-3">
          {opportunity.shortDescription}
        </p>

        <div className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-xs font-medium text-forest-800/85">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
            <span>{opportunity.location}</span>
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-teal-600 shrink-0" />
              {formattedDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-teal-600 shrink-0" />
              {opportunity.time}
            </span>
          </div>
        </div>

        <div className="mt-5 pt-2 flex items-center justify-between gap-3">
          {isApplied ? (
            <div className="flex w-full items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  statusBadgeMap[applicationStatus]?.cls || 'bg-forest-50 text-forest-800'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {statusBadgeMap[applicationStatus]?.label || 'Applied'}
              </span>
              <button
                type="button"
                onClick={() => onApplyClick(opportunity)}
                className="text-xs font-semibold text-forest-700 hover:text-forest-950 underline underline-offset-4"
              >
                Details
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onApplyClick(opportunity)}
              disabled={isFull && userRole !== 'organization'}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isFull
                  ? 'bg-cream-200 text-forest-700/60 cursor-not-allowed'
                  : 'bg-gradient-brand hover:bg-gradient-brand-hover text-cream-50 shadow-soft hover:shadow-glow'
              }`}
            >
              <span>{isFull ? 'Positions Filled' : 'Apply Now'}</span>
              {!isFull && <ArrowRight className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
