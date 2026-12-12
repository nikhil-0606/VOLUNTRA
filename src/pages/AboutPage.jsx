import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Eye, HeartHandshake, ShieldCheck, Layers, ArrowRight } from 'lucide-react';
import ImpactSection from '../components/ImpactSection';
import { assetUrl } from '../lib/assetUrl';

const PROBLEMS_SOLVED = [
  {
    title: 'Replacing scattered spreadsheets & flyers',
    description:
      'Volunteers no longer have to hunt through outdated social posts or broken contact forms to find trustworthy local drives.',
    icon: Layers,
  },
  {
    title: 'Streamlining NGO volunteer coordination',
    description:
      'Small and growing nonprofits get a clean dashboard to publish opportunities, review applicants, and confirm attendance effortlessly.',
    icon: ShieldCheck,
  },
  {
    title: 'Recognizing every hour contributed',
    description:
      'Every accepted shift and completed event builds a transparent record of real community service for volunteers.',
    icon: HeartHandshake,
  },
];

export default function AboutPage() {
  return (
    <div className="bg-cream-50">
      {/* Intro Hero */}
      <section className="py-14 sm:py-20 border-b border-cream-200 bg-gradient-to-b from-forest-50/80 to-cream-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center rounded-full bg-white border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-800 shadow-soft">
                About Voluntra
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-forest-950 leading-tight">
                Bridging generous hearts with communities that need them most.
              </h1>
              <p className="text-base text-forest-800/85 leading-relaxed">
                Voluntra is a social-impact platform built to connect everyday volunteers with verified NGOs, charities, shelters, and grassroots neighborhood initiatives. We believe showing up for your community should feel effortless, transparent, and deeply rewarding.
              </p>
              <p className="text-sm sm:text-base text-forest-800/80 leading-relaxed">
                Too often, willing people want to help but do not know where to start—while local charities spend precious hours manually coordinating sign-ups. Voluntra bridges that gap with one intuitive ecosystem.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[2rem] overflow-hidden border border-cream-300 bg-white p-2.5 shadow-elevated">
                <img
                  src={assetUrl('images/about-community.jpg')}
                  alt="Nonprofit coordinators and volunteers planning neighborhood outreach together"
                  className="h-[320px] sm:h-[380px] w-full rounded-[1.5rem] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-forest-200 bg-white p-8 shadow-soft">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-soft">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-forest-950">Our Mission</h2>
              <p className="mt-3 text-lg font-medium text-forest-800 leading-relaxed">
                “To make volunteering accessible, simple and meaningful for everyone.”
              </p>
              <p className="mt-3 text-sm text-forest-800/75 leading-relaxed">
                From one-day neighborhood cleanups to ongoing youth mentorship, we remove friction so anyone can step in with confidence.
              </p>
            </div>

            <div className="rounded-3xl border border-teal-200 bg-forest-950 p-8 text-cream-50 shadow-elevated">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/20 border border-teal-400/30 text-teal-300">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-white">Our Vision</h2>
              <p className="mt-3 text-lg font-medium text-teal-100 leading-relaxed">
                “To build a connected community where everyone has the opportunity to create positive social change.”
              </p>
              <p className="mt-3 text-sm text-cream-200/75 leading-relaxed">
                A world where local nonprofits thrive with reliable community support and every small act compounds into lasting resilience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Problems Solved & How We Connect */}
      <section className="py-16 bg-cream-100/70 border-y border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Why Voluntra Was Created
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-forest-950">
              Solving the coordination gap in community service
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROBLEMS_SOLVED.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-cream-300/80 bg-white p-6 shadow-soft"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-teal-700 border border-forest-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-forest-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-forest-800/80 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-3xl border border-cream-300 bg-white p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-soft">
            <div className="max-w-2xl">
              <h3 className="font-display text-2xl font-bold text-forest-950">
                How we connect volunteers &amp; organizations
              </h3>
              <p className="mt-2 text-sm text-forest-800/80 leading-relaxed">
                Organizations register their profile, publish structured opportunities with clear dates and headcounts, and manage incoming volunteer applications from a single command center. Volunteers browse by cause or city, apply in one click, and track accepted shifts and hours in real time.
              </p>
            </div>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-soft shrink-0"
            >
              <span>Browse Opportunities</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <ImpactSection />
    </div>
  );
}
