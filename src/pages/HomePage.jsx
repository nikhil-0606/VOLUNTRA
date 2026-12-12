import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  HeartHandshake,
  Sparkles,
  CheckCircle2,
  Building2,
  Users,
  CalendarCheck2,
  ShieldCheck,
  Search,
  UserCheck,
  Quote,
} from 'lucide-react';
import OpportunityCard from '../components/OpportunityCard';
import ApplicationModal from '../components/ApplicationModal';
import HowItWorksSection from '../components/HowItWorksSection';
import ImpactSection from '../components/ImpactSection';
import AnimatedCounter from '../components/AnimatedCounter';
import { CATEGORIES, CATEGORY_META, DEMO_PLATFORM_IMPACT } from '../data/seedData';
import { voluntraService } from '../services/voluntraService';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../lib/assetUrl';

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState([]);
  const [applicationsMap, setApplicationsMap] = useState({});
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const opps = await voluntraService.getOpportunities();
      setOpportunities(opps);
      if (user?.role === 'volunteer') {
        const apps = await voluntraService.getApplicationsForVolunteer(user.id);
        const map = {};
        apps.forEach((a) => {
          if (a.status !== 'cancelled') {
            map[a.opportunityId] = a;
          }
        });
        setApplicationsMap(map);
      } else {
        setApplicationsMap({});
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id, user?.role]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/opportunities?q=${encodeURIComponent(q)}` : '/opportunities');
  };

  const featuredOpportunities = opportunities
    .filter((o) => o.featured && o.status === 'open')
    .slice(0, 3);

  const displayedFeatured =
    featuredOpportunities.length > 0 ? featuredOpportunities : opportunities.slice(0, 3);

  return (
    <div className="bg-cream-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[540px] w-[1000px] rounded-full bg-gradient-to-tr from-forest-100/80 via-teal-100/55 to-cream-200/40 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/95 px-4 py-1.5 text-xs font-semibold text-forest-800 shadow-soft">
                <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                <span>VOLUNTRA · Small Acts. Big Impact.</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-forest-950 leading-[1.08]">
                Make a Difference.{' '}
                <span className="text-gradient-brand">One Volunteer at a Time.</span>
              </h1>

              <p className="text-base sm:text-lg text-forest-800/85 leading-relaxed max-w-xl">
                Discover meaningful volunteering opportunities, connect with organizations and create positive change in your community.
              </p>

              {/* Modern Hero Quick-Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-cream-300 bg-white p-2 shadow-elevated max-w-xl"
              >
                <div className="relative flex-1">
                  <Search className="h-4.5 w-4.5 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search causes, cities, or NGOs..."
                    aria-label="Quick search opportunities"
                    className="w-full rounded-xl bg-transparent pl-10 pr-3 py-2.5 text-sm text-forest-950 placeholder:text-forest-700/45 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand hover:bg-gradient-brand-hover px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-soft transition-all shrink-0"
                >
                  <span>Explore Opportunities</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={
                    user
                      ? user.role === 'organization'
                        ? '/dashboard/organization'
                        : '/dashboard/volunteer'
                      : '/register'
                  }
                  className="inline-flex items-center gap-2 rounded-2xl border border-forest-300 bg-white px-5 py-3 text-sm font-semibold text-forest-900 hover:bg-cream-100 hover:border-forest-500 transition-all shadow-soft"
                >
                  <HeartHandshake className="h-4.5 w-4.5 text-teal-600" />
                  <span>{user ? 'Open My Dashboard' : 'Become a Volunteer'}</span>
                </Link>
                <Link
                  to="/dashboard/volunteer"
                  className="inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold text-forest-800 hover:bg-forest-50 transition-colors"
                >
                  <UserCheck className="h-4 w-4 text-teal-600" />
                  <span>Person&apos;s Dashboard</span>
                </Link>
                <Link
                  to="/dashboard/organization"
                  className="inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold text-forest-800 hover:bg-teal-50 transition-colors"
                >
                  <Building2 className="h-4 w-4 text-teal-600" />
                  <span>Organization Dashboard</span>
                </Link>
              </div>

              {/* Hero Impact Quick Stats (Sample Showcase Figures) */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-cream-300/80 max-w-lg">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-forest-950">
                    <AnimatedCounter target={DEMO_PLATFORM_IMPACT.totalVolunteers} suffix="+" />
                  </p>
                  <p className="text-xs font-medium text-forest-700/80 flex items-center gap-1 mt-0.5">
                    <Users className="h-3.5 w-3.5 text-teal-600" />
                    Volunteers
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-forest-950">
                    <AnimatedCounter target={DEMO_PLATFORM_IMPACT.partnerOrganizations} suffix="+" />
                  </p>
                  <p className="text-xs font-medium text-forest-700/80 flex items-center gap-1 mt-0.5">
                    <Building2 className="h-3.5 w-3.5 text-teal-600" />
                    Organizations
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-forest-950">
                    <AnimatedCounter target={DEMO_PLATFORM_IMPACT.completedEvents} suffix="+" />
                  </p>
                  <p className="text-xs font-medium text-forest-700/80 flex items-center gap-1 mt-0.5">
                    <CalendarCheck2 className="h-3.5 w-3.5 text-teal-600" />
                    Completed Drives
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-forest-700/60">
                * Figures reflect sample platform showcase metrics.
              </p>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[2rem] overflow-hidden border border-cream-300 bg-white p-2.5 shadow-elevated">
                <img
                  src={assetUrl('images/hero-volunteers.jpg')}
                  alt="Volunteers collaborating outdoors planting trees and packing community supplies"
                  className="h-[340px] sm:h-[440px] w-full rounded-[1.5rem] object-cover"
                />
                {/* Floating card 1 */}
                <div className="hidden sm:flex absolute -bottom-4 left-6 items-center gap-3 rounded-2xl border border-cream-200 bg-white/95 backdrop-blur-md px-4 py-3 shadow-elevated animate-float-slow">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-forest-950">Verified Local NGOs</p>
                    <p className="text-[11px] text-forest-700/80">
                      Direct sign-up &amp; shift tracking
                    </p>
                  </div>
                </div>

                {/* Floating card 2 */}
                <div className="hidden sm:flex absolute top-6 -right-3 items-center gap-2.5 rounded-2xl border border-teal-200 bg-forest-950/90 backdrop-blur-md px-4 py-2.5 text-cream-50 shadow-elevated">
                  <ShieldCheck className="h-4.5 w-4.5 text-teal-300" />
                  <span className="text-xs font-semibold">Dual Volunteer &amp; Org Dashboards</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cause Categories Strip */}
      <section className="py-10 border-y border-cream-200 bg-cream-100/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-forest-950">
                Browse by Cause Area
              </h2>
              <p className="text-sm text-forest-800/75">
                Pick a cause close to your heart and discover upcoming drives.
              </p>
            </div>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
            >
              <span>View all opportunities</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/opportunities?category=${encodeURIComponent(category)}`}
                className="group rounded-2xl border border-cream-300/80 bg-white p-3.5 text-center shadow-soft hover:border-teal-400 hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="mx-auto h-12 w-12 overflow-hidden rounded-xl mb-2.5 border border-cream-200">
                  <img
                    src={CATEGORY_META[category].image}
                    alt={category}
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <p className="text-xs font-bold text-forest-950 leading-snug">{category}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-800">
                Featured Opportunities
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
                Urgent &amp; upcoming community drives
              </h2>
            </div>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 rounded-xl border border-forest-300 bg-white px-4 py-2.5 text-sm font-semibold text-forest-900 hover:bg-cream-100 transition-colors self-start md:self-auto"
            >
              <span>Explore All Opportunities</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[440px] rounded-3xl border border-cream-200 bg-white animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedFeatured.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  applicationStatus={applicationsMap[opp.id]?.status}
                  userRole={user?.role}
                  onApplyClick={(item) => setSelectedOpp(item)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <div className="bg-cream-100/70 border-y border-cream-200">
        <HowItWorksSection compact />
      </div>

      {/* Dual Dashboard Showcase Bento */}
      <section className="py-16 sm:py-20 bg-cream-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 border border-forest-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-forest-800">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              Built for Both Sides of Impact
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
              Dedicated Dashboards for Volunteers &amp; Organizations
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-cream-300 bg-white p-8 shadow-soft hover:shadow-elevated transition-all flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 border border-forest-200">
                  <UserCheck className="h-6 w-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-forest-950">
                  Person&apos;s (Volunteer) Dashboard
                </h3>
                <p className="text-sm text-forest-800/80 leading-relaxed">
                  Track every application status in real time, monitor your volunteer hours milestone, unlock impact badges, view upcoming shifts, and update your skills &amp; causes.
                </p>
              </div>
              <Link
                to="/dashboard/volunteer"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-soft self-start"
              >
                <span>Open Volunteer Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-teal-200 bg-forest-950 p-8 text-cream-50 shadow-elevated flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/20 text-teal-300 border border-teal-400/30">
                  <Building2 className="h-6 w-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Organization &amp; NGO Dashboard
                </h3>
                <p className="text-sm text-cream-200/80 leading-relaxed">
                  Publish and manage volunteering drives, monitor spot fill rates, review applicant skills &amp; notes, accept or decline volunteers, and verify completed participation.
                </p>
              </div>
              <Link
                to="/dashboard/organization"
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-500 hover:bg-teal-400 px-5 py-3 text-sm font-semibold text-forest-950 shadow-soft self-start transition-colors"
              >
                <span>Open Organization Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Community Voices */}
      <section className="py-14 bg-cream-100/70 border-t border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-cream-300 bg-white p-7 shadow-soft space-y-4">
              <Quote className="h-7 w-7 text-teal-500" />
              <p className="text-sm sm:text-base text-forest-900 leading-relaxed">
                “I found a weekend creek restoration drive ten minutes from my home, applied in thirty seconds, and now volunteer every month with neighbors I met on Voluntra.”
              </p>
              <div className="flex items-center gap-3 pt-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-100 font-display text-sm font-bold text-forest-800">
                  MP
                </div>
                <div>
                  <p className="text-sm font-bold text-forest-950">Maya Patel</p>
                  <p className="text-xs text-forest-700/80">Community Volunteer · Austin, TX</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-cream-300 bg-white p-7 shadow-soft space-y-4">
              <Quote className="h-7 w-7 text-teal-500" />
              <p className="text-sm sm:text-base text-forest-900 leading-relaxed">
                “Before Voluntra, our small team spent hours tracking sign-ups in spreadsheets. Now we publish an event once, review applicants cleanly, and focus on our mission.”
              </p>
              <div className="flex items-center gap-3 pt-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 font-display text-sm font-bold text-teal-800">
                  EA
                </div>
                <div>
                  <p className="text-sm font-bold text-forest-950">Elena Alvarez</p>
                  <p className="text-xs text-forest-700/80">Program Director · GreenRoots Alliance</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <ImpactSection />

      {/* Dual CTA Band */}
      <section className="py-16 sm:py-20 bg-cream-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] bg-gradient-brand p-8 sm:p-12 text-cream-50 shadow-elevated relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute right-0 top-0 h-64 w-64 rounded-full bg-white/10 blur-2xl -translate-y-1/2 translate-x-1/3"
            />
            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-8 space-y-3">
                <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-100">
                  For Volunteers &amp; Nonprofits
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Ready to turn care into measurable community action?
                </h2>
                <p className="text-sm sm:text-base text-cream-100/90 max-w-2xl leading-relaxed">
                  Join thousands of changemakers discovering local shifts, or register your NGO to publish opportunities and coordinate volunteers in minutes.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <Link
                  to="/register"
                  className="rounded-2xl bg-cream-50 px-5 py-3 text-sm font-bold text-forest-950 hover:bg-white shadow-soft transition-colors"
                >
                  Join as Volunteer
                </Link>
                <Link
                  to="/register?role=organization"
                  className="rounded-2xl border border-white/35 bg-white/10 backdrop-blur-sm px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  Register Organization
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {selectedOpp && (
        <ApplicationModal
          opportunity={selectedOpp}
          existingApplication={applicationsMap[selectedOpp.id]}
          onClose={() => setSelectedOpp(null)}
          onApplied={loadData}
        />
      )}
    </div>
  );
}
