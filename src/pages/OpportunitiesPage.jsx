import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, RotateCcw, Compass } from 'lucide-react';
import OpportunityCard from '../components/OpportunityCard';
import ApplicationModal from '../components/ApplicationModal';
import { CATEGORIES } from '../data/seedData';
import { voluntraService } from '../services/voluntraService';
import { useAuth } from '../context/AuthContext';

export default function OpportunitiesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [opportunities, setOpportunities] = useState([]);
  const [applicationsMap, setApplicationsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [sortBy, setSortBy] = useState('date-asc');
  const [selectedOpp, setSelectedOpp] = useState(null);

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

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const locations = useMemo(() => {
    const set = new Set(opportunities.map((o) => o.location));
    return ['All', ...Array.from(set).sort()];
  }, [opportunities]);

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = opportunities.filter((opp) => {
      if (selectedCategory !== 'All' && opp.category !== selectedCategory) return false;
      if (selectedLocation !== 'All' && opp.location !== selectedLocation) return false;
      if (q) {
        const haystack = `${opp.title} ${opp.organizationName} ${opp.location} ${opp.category} ${opp.shortDescription}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'spots-desc') return b.positionsAvailable - a.positionsAvailable;
      if (sortBy === 'hours-asc') return a.durationHours - b.durationHours;
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      return 0;
    });

    return list;
  }, [opportunities, searchQuery, selectedCategory, selectedLocation, sortBy]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLocation('All');
    setSortBy('date-asc');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream-50 pb-20">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-forest-50/90 to-cream-50 border-b border-cream-200 pt-10 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-teal-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-800 shadow-soft">
              <Compass className="h-3.5 w-3.5 text-teal-600" />
              Opportunity Discovery
            </span>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
              Explore Volunteering Opportunities
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-forest-800/80">
              Filter by cause, city, or schedule to find where your time and skills can create immediate impact.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-8 rounded-3xl border border-cream-300/90 bg-white p-4 sm:p-5 shadow-soft space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-6 relative">
                <Search className="h-4.5 w-4.5 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, NGO, cause, or keyword..."
                  aria-label="Search opportunities"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-10 pr-4 py-3 text-sm text-forest-950 placeholder:text-forest-700/45 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="md:col-span-3 relative">
                <MapPin className="h-4.5 w-4.5 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  aria-label="Filter by location"
                  className="w-full appearance-none rounded-2xl border border-cream-300 bg-cream-50/70 pl-10 pr-8 py-3 text-sm font-medium text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'All' ? 'All Locations' : loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 relative">
                <SlidersHorizontal className="h-4.5 w-4.5 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort opportunities"
                  className="w-full appearance-none rounded-2xl border border-cream-300 bg-cream-50/70 pl-10 pr-8 py-3 text-sm font-medium text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="date-asc">Sort: Soonest Date</option>
                  <option value="spots-desc">Sort: Most Open Spots</option>
                  <option value="hours-asc">Sort: Shortest Shift</option>
                  <option value="newest">Sort: Recently Added</option>
                </select>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {['All', ...CATEGORIES].map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-gradient-brand text-white shadow-soft'
                        : 'bg-cream-100 text-forest-800 hover:bg-cream-200 border border-cream-300/70'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

              {(searchQuery || selectedCategory !== 'All' || selectedLocation !== 'All') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm font-medium text-forest-800">
            Showing <span className="font-bold text-forest-950">{filteredOpportunities.length}</span>{' '}
            {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
            {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-[440px] rounded-3xl border border-cream-200 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div className="rounded-3xl border border-cream-300 bg-white p-12 text-center shadow-soft">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-teal-600">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-forest-950">
              No matching opportunities found
            </h2>
            <p className="mt-2 text-sm text-forest-800/75 max-w-md mx-auto">
              Try adjusting your search keywords, picking another location, or clearing category filters to see all available drives.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
            >
              <RotateCcw className="h-4 w-4" />
              Show All Opportunities
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredOpportunities.map((opp) => (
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
