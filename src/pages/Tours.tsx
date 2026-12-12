import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, RotateCcw, Search, ShoppingBag } from 'lucide-react';
import CurrencySwitcher from '../components/CurrencySwitcher';
import EditorialImage from '../components/EditorialImage';
import SpatialCard from '../components/SpatialCard';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { ACTIVITIES, DESTINATIONS, PACKAGES } from '../data/siteData';

interface ToursProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function Tours({ onOpenEnquiry }: ToursProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isInCart, addToCart, openCart } = useCart();
  const { formatPerPerson } = usePreferences();

  const destination = searchParams.get('destination') || '';
  const region = searchParams.get('region') || '';
  const activity = searchParams.get('activity') || '';
  const category = searchParams.get('category') || '';
  const duration = searchParams.get('duration') || '';
  const budget = searchParams.get('budget') || '';
  const q = searchParams.get('q') || '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const filteredPackages = useMemo(() => {
    return PACKAGES.filter((pkg) => {
      if (destination && pkg.destinationSlug !== destination) return false;
      if (region && !pkg.region.toLowerCase().includes(region.toLowerCase())) return false;
      if (activity && pkg.activitySlug !== activity) return false;
      if (category && pkg.category !== category) return false;

      if (duration === 'short' && pkg.durationDays > 3) return false;
      if (duration === 'medium' && (pkg.durationDays < 4 || pkg.durationDays > 10)) {
        return false;
      }
      if (duration === 'long' && pkg.durationDays < 11) return false;

      if (budget === 'under-700' && (pkg.priceUsd === 0 || pkg.priceUsd >= 700)) {
        return false;
      }
      if (
        budget === '700-1200' &&
        (pkg.priceUsd === 0 || pkg.priceUsd < 700 || pkg.priceUsd > 1200)
      ) {
        return false;
      }
      if (budget === 'over-1200' && pkg.priceUsd <= 1200) {
        return false;
      }
      if (budget === 'on-request' && pkg.priceUsd !== 0) {
        return false;
      }

      if (q.trim()) {
        const needle = q.trim().toLowerCase();
        const hay = `${pkg.title} ${pkg.region} ${pkg.destination} ${pkg.activity} ${pkg.summary}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }

      return true;
    });
  }, [destination, region, activity, category, duration, budget, q]);

  const hasActiveFilters = Boolean(
    destination || region || activity || category || duration || budget || q
  );

  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <div className="border-b border-divider-subtle pb-8 mb-10">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Expeditions &amp; Flights
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h1 className="font-display text-4xl sm:text-6xl text-ink leading-none">
              Curated Himalayan Journeys
            </h1>
            <div className="flex flex-wrap items-center gap-4">
              <CurrencySwitcher />
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted tabular-nums">
                Showing {filteredPackages.length} of {PACKAGES.length} Journeys
              </p>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-canvas-secondary/45 border border-divider-subtle rounded-2xl p-5 sm:p-6 mb-12 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Search Everest, Mustang, Heli..."
                aria-label="Search packages"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <select
              value={destination}
              onChange={(e) => updateParam('destination', e.target.value)}
              aria-label="Filter by destination"
              className="h-11 px-3 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">All Destinations</option>
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={activity}
              onChange={(e) => updateParam('activity', e.target.value)}
              aria-label="Filter by activity"
              className="h-11 px-3 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">All Activities</option>
              {ACTIVITIES.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>

            <select
              value={duration}
              onChange={(e) => updateParam('duration', e.target.value)}
              aria-label="Filter by duration"
              className="h-11 px-3 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">Any Duration</option>
              <option value="short">1 – 3 Days</option>
              <option value="medium">4 – 10 Days</option>
              <option value="long">11+ Days</option>
            </select>

            <select
              value={budget}
              onChange={(e) => updateParam('budget', e.target.value)}
              aria-label="Filter by budget"
              className="h-11 px-3 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">Any Budget</option>
              <option value="under-700">Under US$ 700</option>
              <option value="700-1200">US$ 700 – 1,200</option>
              <option value="over-1200">US$ 1,200+</option>
              <option value="on-request">Price on Request</option>
            </select>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2 border-t border-divider-subtle">
              <span className="text-xs text-body">
                Active filters applied{region ? ` · ${region}` : ''}{category ? ` · ${category}` : ''}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-green hover:text-ink transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {filteredPackages.length === 0 ? (
          <div className="rounded-2xl border border-divider-subtle bg-canvas-secondary/30 p-12 text-center space-y-4">
            <h2 className="font-display text-3xl text-ink">
              No matching journeys found
            </h2>
            <p className="text-sm text-body max-w-md mx-auto">
              Adjust your filters or tell our Kathmandu team your preferred dates and route for a bespoke itinerary.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium"
              >
                Clear All Filters
              </button>
              <button
                type="button"
                onClick={() => onOpenEnquiry()}
                className="px-5 py-2.5 rounded-full border border-ink text-ink text-xs font-medium"
              >
                Request Custom Trip
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPackages.map((pkg) => (
              <SpatialCard key={pkg.id} className="h-full">
                <article
                  className="group h-full flex flex-col justify-between rounded-2xl border border-divider-subtle bg-white/45 overflow-hidden shadow-[0_14px_38px_rgba(23,25,24,0.05)]"
                >
                <div>
                  <Link to={`/tours/${pkg.slug}`} className="block">
                    <EditorialImage
                      src={pkg.image}
                      alt={pkg.imageAlt}
                      label={pkg.title}
                      objectPosition={pkg.imagePosition}
                      className="aspect-[4/3] w-full"
                      imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                      <span>{pkg.destination}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pkg.region}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pkg.activity}</span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                      <Link
                        to={`/tours/${pkg.slug}`}
                        className="hover:text-brand-green transition-colors"
                      >
                        {pkg.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-body leading-relaxed">
                      {pkg.summary}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-divider-subtle flex items-center justify-between gap-4">
                  <div className="text-xs text-body tabular-nums">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'} · {pkg.maxElevationM.toLocaleString()} m · {pkg.difficulty}
                    </span>
                    <span className="font-medium text-ink text-sm">
                      {formatPerPerson(pkg.priceUsd)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => (isInCart(pkg.slug) ? openCart() : addToCart(pkg.slug, 2))}
                      className={`px-3 py-2 rounded-full border text-xs font-medium transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
                        isInCart(pkg.slug)
                          ? 'border-brand-green bg-brand-green/10 text-brand-green'
                          : 'border-divider-subtle text-ink hover:border-ink'
                      }`}
                    >
                      {isInCart(pkg.slug) ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/tours/${pkg.slug}`}
                      className="px-4 py-2 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
              </SpatialCard>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
