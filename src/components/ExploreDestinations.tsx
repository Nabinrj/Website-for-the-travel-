import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, MapPin, ShoppingBag } from 'lucide-react';
import EditorialImage from './EditorialImage';
import SpatialCard from './SpatialCard';
import { useCart } from '../context/CartContext';
import { DESTINATIONS, PACKAGES } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

const QUICK_REGIONS = [
  { label: 'Everest Region', query: 'region=Everest', country: 'Nepal' },
  { label: 'Annapurna Region', query: 'region=Annapurna', country: 'Nepal' },
  { label: 'Manaslu Circuit', query: 'region=Manaslu', country: 'Nepal' },
  { label: 'Upper Mustang', query: 'region=Upper+Mustang', country: 'Nepal' },
  { label: 'Kathmandu & Chitwan', query: 'region=Kathmandu+%26+Chitwan', country: 'Nepal' },
  { label: 'Paro & Punakha', query: 'destination=bhutan', country: 'Bhutan' },
  { label: 'Lhasa & Plateau', query: 'destination=tibet', country: 'Tibet' },
];

export default function ExploreDestinations() {
  const sectionRef = useRef<HTMLElement>(null);
  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);
  const { isInCart, addToCart, openCart } = useCart();

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.pillar-word', {
        y: 28,
        opacity: 0,
        rotateX: 18,
        duration: 0.7,
        stagger: 0.14,
        ease: 'power3.out',
        transformPerspective: 1000,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from('.explore-dest-card', {
        y: 40,
        rotateX: 10,
        scale: 0.95,
        opacity: 0,
        duration: 0.85,
        stagger: 0.15,
        ease: 'power3.out',
        transformPerspective: 1300,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="explore-destinations"
      ref={sectionRef}
      className="bg-canvas py-16 sm:py-22 px-5 sm:px-8 lg:px-12 border-t border-divider-subtle"
      aria-labelledby="explore-destinations-heading"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Finsure-Style 3-Word Kinetic Header ("Nepal. Bhutan. Tibet.") */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-divider-subtle">
          <div className="space-y-3 max-w-3xl">
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green">
              01 · Explore Our Destinations
            </p>
            <h2
              id="explore-destinations-heading"
              className="font-display text-4xl sm:text-6xl text-ink leading-[1.02] flex flex-wrap items-baseline gap-x-4 gap-y-1"
            >
              {DESTINATIONS.map((dest, idx) => {
                const isActive = focusedSlug === dest.slug;
                return (
                  <button
                    key={dest.slug}
                    type="button"
                    onMouseEnter={() => setFocusedSlug(dest.slug)}
                    onMouseLeave={() => setFocusedSlug(null)}
                    onClick={() =>
                      setFocusedSlug((prev) => (prev === dest.slug ? null : dest.slug))
                    }
                    className={`pillar-word relative pb-1 transition-colors duration-300 text-left ${
                      focusedSlug && !isActive
                        ? 'text-muted/55'
                        : isActive
                        ? 'text-brand-green'
                        : 'text-ink hover:text-brand-green'
                    }`}
                  >
                    <span>
                      {dest.name}
                      {idx < DESTINATIONS.length - 1 ? '.' : '.'}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 bottom-0 h-[2px] bg-brand-green transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0'
                      }`}
                    />
                  </button>
                );
              })}
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed max-w-2xl">
              Three Himalayan kingdoms, one Kathmandu planning desk. Select a destination to inspect its active journeys or add packages directly to your Trip Cart.
            </p>
          </div>

          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.2em] uppercase text-brand-green hover:text-ink transition-colors whitespace-nowrap shrink-0"
          >
            <span>All Destinations</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3-Pillar Spotlight Cards (Finsure "Clarity. Cognition. Confidence." Focus Rhythm) */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
          onMouseLeave={() => setFocusedSlug(null)}
        >
          {DESTINATIONS.map((dest, idx) => {
            const destPackages = PACKAGES.filter((p) => p.destinationSlug === dest.slug);
            const topPackages = destPackages.slice(0, 3);
            const isSpotlight = focusedSlug === dest.slug;
            const isDimmed = focusedSlug !== null && !isSpotlight;

            return (
              <div
                key={dest.slug}
                onMouseEnter={() => setFocusedSlug(dest.slug)}
                className={`explore-dest-card transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isSpotlight
                    ? 'scale-[1.02] z-10'
                    : isDimmed
                    ? 'opacity-70 scale-[0.98]'
                    : 'opacity-100 scale-100'
                }`}
              >
                <SpatialCard className="h-full" maxTilt={4.5}>
                  <article
                    className={`group h-full flex flex-col justify-between rounded-2xl border overflow-hidden transition-all duration-300 ${
                      isSpotlight
                        ? 'border-brand-green/55 bg-white shadow-[0_24px_60px_rgba(27,127,75,0.14)]'
                        : 'border-divider-subtle bg-white/55 shadow-[0_14px_38px_rgba(23,25,24,0.06)]'
                    }`}
                  >
                    <div>
                      <Link to={`/destinations/${dest.slug}`} className="block relative overflow-hidden">
                        <EditorialImage
                          src={dest.image}
                          alt={dest.imageAlt}
                          label={dest.name}
                          objectPosition={dest.imagePosition}
                          className="aspect-[16/10] w-full"
                          imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
                        />
                      </Link>

                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-muted tabular-nums">
                          <span>0{idx + 1} · {dest.name}</span>
                          <span className="text-brand-green font-medium">
                            {destPackages.length} {destPackages.length === 1 ? 'Package' : 'Packages'}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-3xl text-ink leading-tight">
                            <Link
                              to={`/destinations/${dest.slug}`}
                              className="hover:text-brand-green transition-colors"
                            >
                              {dest.name}
                            </Link>
                          </h3>
                          <p className="text-sm text-body mt-1.5 leading-relaxed">
                            {dest.tagline}
                          </p>
                        </div>

                        {/* Featured Packages Right Inside Each Destination Pillar */}
                        <div className="pt-3 border-t border-divider-subtle space-y-2">
                          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                            Key Packages
                          </p>
                          <ul className="space-y-1.5">
                            {topPackages.map((pkg) => {
                              const inCart = isInCart(pkg.slug);
                              return (
                                <li
                                  key={pkg.slug}
                                  className="flex items-center justify-between gap-2 text-xs py-1"
                                >
                                  <Link
                                    to={`/tours/${pkg.slug}`}
                                    className="font-medium text-ink hover:text-brand-green transition-colors truncate"
                                  >
                                    {pkg.title}
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => (inCart ? openCart() : addToCart(pkg.slug, 2))}
                                    aria-label={
                                      inCart ? `${pkg.title} added to cart` : `Add ${pkg.title} to cart`
                                    }
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors shrink-0 ${
                                      inCart
                                        ? 'border-brand-green bg-brand-green/10 text-brand-green'
                                        : 'border-divider-subtle text-ink hover:border-ink'
                                    }`}
                                  >
                                    {inCart ? (
                                      <>
                                        <Check className="w-3 h-3" />
                                        <span>Added</span>
                                      </>
                                    ) : (
                                      <>
                                        <ShoppingBag className="w-3 h-3" />
                                        <span>Add</span>
                                      </>
                                    )}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-divider-subtle flex items-center justify-between gap-3">
                      <Link
                        to={`/tours?destination=${dest.slug}`}
                        className="text-xs font-medium text-ink hover:text-brand-green transition-colors whitespace-nowrap"
                      >
                        Browse All {dest.name}
                      </Link>
                      <Link
                        to={`/destinations/${dest.slug}`}
                        aria-label={`Explore ${dest.name}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Explore</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                </SpatialCard>
              </div>
            );
          })}
        </div>

        {/* Quick Region Jump Bar */}
        <div className="mt-9 pt-6 border-t border-divider-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-muted shrink-0">
            <MapPin className="w-3.5 h-3.5 text-brand-green" />
            <span>Jump By Region</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUICK_REGIONS.map((region) => (
              <Link
                key={region.label}
                to={`/tours?${region.query}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-divider-subtle bg-white/60 hover:bg-brand-green hover:text-white hover:border-brand-green text-xs font-medium text-ink transition-colors whitespace-nowrap"
              >
                <span>{region.label}</span>
                <span className="opacity-60 text-[11px]">({region.country})</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
