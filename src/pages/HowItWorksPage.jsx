import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Building2, UserCheck } from 'lucide-react';
import HowItWorksSection from '../components/HowItWorksSection';

export default function HowItWorksPage() {
  return (
    <div className="bg-cream-50">
      <section className="pt-12 pb-4 bg-gradient-to-b from-forest-50/80 to-cream-50 border-b border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-forest-950">
            Simple for Volunteers. Powerful for Nonprofits.
          </h1>
          <p className="mt-3 text-base text-forest-800/80 max-w-2xl mx-auto">
            See how Voluntra turns everyday willingness into organized, verified social impact.
          </p>
        </div>
      </section>

      <HowItWorksSection />

      {/* Dual Workflows */}
      <section className="py-16 bg-cream-100/70 border-t border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-cream-300 bg-white p-8 shadow-soft space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1 text-xs font-bold text-forest-800">
              <UserCheck className="h-4 w-4 text-teal-600" />
              For Volunteers
            </div>
            <h2 className="font-display text-2xl font-bold text-forest-950">
              Your volunteering journey, organized
            </h2>
            <ul className="space-y-3 text-sm text-forest-800/85">
              {[
                'Build a profile highlighting your skills, city, and favorite causes.',
                'Search across 7 social impact categories with live spot counts.',
                'Apply with one click and track approval status in your personal dashboard.',
                'Log and review upcoming shifts and completed volunteer hours.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-teal-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-soft"
              >
                <span>Create Volunteer Account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-teal-200 bg-white p-8 shadow-soft space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3.5 py-1 text-xs font-bold text-teal-800">
              <Building2 className="h-4 w-4 text-teal-600" />
              For Organizations &amp; NGOs
            </div>
            <h2 className="font-display text-2xl font-bold text-forest-950">
              Effortless drive creation &amp; roster management
            </h2>
            <ul className="space-y-3 text-sm text-forest-800/85">
              {[
                'Register your NGO or community initiative in under two minutes.',
                'Publish, edit, or close volunteering opportunities anytime.',
                'Review incoming volunteer applications with skills and notes attached.',
                'Accept, decline, or verify completed participation with one click.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-teal-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                to="/register?role=organization"
                className="inline-flex items-center gap-2 rounded-2xl border border-forest-300 bg-cream-50 px-5 py-3 text-sm font-semibold text-forest-950 hover:bg-cream-100"
              >
                <span>Register Your Organization</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
