import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Clock, ShoppingBag } from 'lucide-react';
import CurrencySwitcher from './CurrencySwitcher';
import EditorialImage from './EditorialImage';
import SpatialCard from './SpatialCard';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { PACKAGES } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

interface PopularDestinationsProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

type FilterKey = 'all' | 'nepal' | 'bhutan' | 'tibet' | 'helicopter-tours';

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All Popular' },
  { key: 'nepal', label: 'Nepal' },
  { key: 'bhutan', label: 'Bhutan' },
  { key: 'tibet', label: 'Tibet' },
  { key: 'helicopter-tours', label: 'Helicopter Tours' },
];

export default function PopularDestinations({ onOpenEnquiry }: PopularDestinationsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { isInCart, addToCart, openCart } = useCart();
  const { formatPerPerson } = usePreferences();

  const visiblePackages = useMemo(() => {
    if (activeFilter === 'all') {
      // Show flagship spread covering Nepal treks, Heli Tours, Bhutan, and Tibet
      const prioritySlugs = [
        'everest-base-camp-trek',
        'annapurna-base-camp-helicopter-tour',
        'annapurna-base-camp-trek',
        'manaslu-circuit-trek',
        'bhutan-paro-punakha-discovery',
        'tibet-lhasa-plateau-overland',
      ];
      return prioritySlugs
        .map((s) => PACKAGES.find((p) => p.slug === s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));
    }
    if (activeFilter === 'helicopter-tours') {
      return PACKAGES.filter((p) => p.activitySlug === 'helicopter-tours');
    }
    return PACKAGES.filter((p) => p.destinationSlug === activeFilter);
  }, [activeFilter]);

  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (!hasMountedRef.current) {
        hasMountedRef.current = true;
        gsap.from('.popular-dest-card', {
          y: 36,
          rotateX: 9,
          scale: 0.96,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          transformPerspective: 1300,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      } else {
        gsap.fromTo(
          '.popular-dest-card',
          { y: 18, rotateX: 5, scale: 0.98, opacity: 0 },
          {
            y: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power2.out',
            transformPerspective: 1200,
            clearProps: 'transform',
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeFilter]);

  return (
    <section
      id="popular-destinations"
      ref={sectionRef}
      className="bg-canvas-secondary/35 py-16 sm:py-22 px-5 sm:px-8 lg:px-12 border-t border-divider-subtle"
      aria-labelledby="popular-destinations-heading"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Header & Destination / Activity Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 mb-10 border-b border-divider-subtle">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green">
              02 · Client Favourites · Nepal · Bhutan · Tibet
            </p>
            <h2
              id="popular-destinations-heading"
              className="font-display text-3xl sm:text-5xl text-ink leading-tight"
            >
              Most Popular Destinations
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Our most requested treks, helicopter flights, and cross-border routes—switch display currency, add journeys to your Trip Cart, or inspect group pricing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <CurrencySwitcher />
            <div
              role="tablist"
              aria-label="Filter popular destinations"
              className="flex flex-wrap items-center gap-1.5 bg-canvas border border-divider-subtle p-1.5 rounded-2xl"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFilter(tab.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-brand-green text-white shadow-sm'
                        : 'text-body hover:text-ink hover:bg-canvas-secondary/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Popular Package Grid with Finsure-style Spotlight Focus + 3D Spatial Tilt */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          onMouseLeave={() => setHoveredId(null)}
        >
          {visiblePackages.map((pkg) => {
            const isSpotlight = hoveredId === pkg.id;
            const isDimmed = hoveredId !== null && !isSpotlight;
            const inCart = isInCart(pkg.slug);

            return (
              <div
                key={pkg.id}
                onMouseEnter={() => setHoveredId(pkg.id)}
                className={`popular-dest-card transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isSpotlight
                    ? 'scale-[1.02] z-10'
                    : isDimmed
                    ? 'opacity-72 scale-[0.985]'
                    : 'opacity-100 scale-100'
                }`}
              >
                <SpatialCard className="h-full" maxTilt={4.5}>
                  <article
                    className={`group h-full flex flex-col justify-between rounded-2xl border bg-canvas overflow-hidden transition-all duration-300 ${
                      isSpotlight
                        ? 'border-brand-green/55 shadow-[0_24px_60px_rgba(27,127,75,0.13)]'
                        : 'border-divider-subtle shadow-[0_14px_38px_rgba(23,25,24,0.06)]'
                    }`}
                  >
                    <div>
                      <Link to={`/tours/${pkg.slug}`} className="block relative overflow-hidden">
                        <EditorialImage
                          src={pkg.image}
                          alt={pkg.imageAlt}
                          label={pkg.title}
                          objectPosition={pkg.imagePosition}
                          className="aspect-[4/3] w-full"
                          imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
                        />
                      </Link>

                      <div className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] uppercase text-muted">
                          <span className="text-brand-green font-medium">{pkg.destination}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pkg.region}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pkg.activity}</span>
                        </div>

                        <h3 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                          <Link
                            to={`/tours/${pkg.slug}`}
                            className="hover:text-brand-green transition-colors"
                          >
                            {pkg.title}
                          </Link>
                        </h3>

                        <p className="text-sm text-body leading-relaxed">
                          {pkg.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-4 border-t border-divider-subtle flex items-center justify-between gap-3">
                      <div className="space-y-0.5 tabular-nums">
                        <div className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">
                          <Clock className="w-3 h-3 text-bronze" />
                          <span>
                            {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'} · Max {pkg.maxElevationM.toLocaleString()} m
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-ink">
                          {formatPerPerson(pkg.priceUsd)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => (inCart ? openCart() : addToCart(pkg.slug, 2))}
                          aria-label={
                            inCart ? `${pkg.title} in trip cart` : `Add ${pkg.title} to trip cart`
                          }
                          className={`px-3 py-2 rounded-full border text-xs font-medium transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
                            inCart
                              ? 'border-brand-green bg-brand-green/10 text-brand-green'
                              : 'border-divider-subtle text-ink hover:border-ink'
                          }`}
                        >
                          {inCart ? (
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
                          className="px-3.5 py-2 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>View Trip</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </SpatialCard>
              </div>
            );
          })}
        </div>

        {/* View All CTA */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-divider-subtle">
          <p className="text-sm text-body">
            Looking for custom dates, group departures, or private helicopter charters?
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenEnquiry()}
              className="px-5 py-2.5 rounded-full border border-ink text-ink text-xs font-medium hover:bg-ink hover:text-canvas transition-colors whitespace-nowrap"
            >
              Request Custom Itinerary
            </button>
            <Link
              to="/tours"
              className="px-6 py-2.5 rounded-full bg-brand-green text-white text-xs font-medium hover:bg-ink transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>View All {PACKAGES.length} Journeys</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
