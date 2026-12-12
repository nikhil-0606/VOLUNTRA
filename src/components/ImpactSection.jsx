import React from 'react';
import { Users, Building2, CalendarCheck2, Clock } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';
import { DEMO_PLATFORM_IMPACT } from '../data/seedData';

const METRICS = [
  {
    label: 'Total Volunteers',
    value: DEMO_PLATFORM_IMPACT.totalVolunteers,
    suffix: '+',
    icon: Users,
    note: 'Active community changemakers',
  },
  {
    label: 'Partner Organizations',
    value: DEMO_PLATFORM_IMPACT.partnerOrganizations,
    suffix: '+',
    icon: Building2,
    note: 'Verified nonprofits & charities',
  },
  {
    label: 'Completed Events',
    value: DEMO_PLATFORM_IMPACT.completedEvents,
    suffix: '+',
    icon: CalendarCheck2,
    note: 'Local drives & outreach shifts',
  },
  {
    label: 'Total Volunteer Hours',
    value: DEMO_PLATFORM_IMPACT.totalVolunteerHours,
    suffix: '+',
    icon: Clock,
    note: 'Collective hours contributed',
  },
];

export default function ImpactSection() {
  return (
    <section className="py-16 sm:py-20 bg-forest-950 text-cream-50 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-forest-500/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-forest-900 border border-teal-500/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-300">
              Collective Impact
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Small acts multiplying across every neighborhood
            </h2>
          </div>
          <p className="text-xs font-medium text-teal-200/80 bg-forest-900/90 border border-forest-800 rounded-xl px-3.5 py-2 self-start md:self-auto">
            Sample showcase metrics (illustrative demo figures)
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-3xl border border-forest-800 bg-forest-900/75 backdrop-blur-md p-6 hover:border-teal-500/50 transition-all duration-300"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-soft">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-5 font-display text-3xl sm:text-4xl font-extrabold text-white">
                  <AnimatedCounter target={item.value} suffix={item.suffix} />
                </p>
                <p className="mt-1 text-sm font-semibold text-teal-300">{item.label}</p>
                <p className="mt-1 text-xs text-cream-200/70">{item.note}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
