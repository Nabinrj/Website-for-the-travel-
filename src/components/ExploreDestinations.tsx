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

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export default function ExploreDestinations() {
  const sectionRef = useRef<HTMLElement>(null);
  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);
  const [revealAll, setRevealAll] = useState<boolean>(() => isReducedMotionPreferred());
  const [scrollProgress, setScrollProgress] = useState<number>(() =>
    isReducedMotionPreferred() ? 1 : 0
  );
  const { isInCart, addToCart, openCart } = useCart();

  useEffect(() => {
    if (isReducedMotionPreferred() || revealAll || !sectionRef.current) {
      setScrollProgress(1);
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isMobile: '(max-width: 1023px)',
      },
      (context) => {
        if (!context.conditions?.isDesktop) {
          setScrollProgress(1);
          return;
        }

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            setScrollProgress(self.progress);
          },
        });
      }
    );

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      mm.revert();
    };
  }, [revealAll]);

  const effectiveProgress = revealAll ? 1 : scrollProgress;

  // Title enters cleanly first (0 -> 0.16), with readable resting floor
  const headerEntrance = easeOutCubic(Math.min(1, effectiveProgress / 0.15));
  const headerOpacity = 0.42 + headerEntrance * 0.58;
  const headerTranslateY = (1 - headerEntrance) * 14;

  return (
    <section
      id="explore-destinations"
      ref={sectionRef}
      className={`relative bg-canvas border-t border-divider-subtle ${
        revealAll ? 'py-14 sm:py-16' : 'py-12 lg:py-0 lg:h-[160vh]'
      } motion-reduce:h-auto motion-reduce:py-14 px-5 sm:px-8 lg:px-12 overflow-x-clip`}
      aria-labelledby="explore-destinations-heading"
    >
      <div
        className={`${
          revealAll ? '' : 'lg:sticky lg:top-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center lg:pt-20 lg:pb-8'
        } max-w-[1440px] w-full mx-auto`}
      >
        {/* Title First — Kinetic "Nepal. Bhutan. Tibet." Header */}
        <div
          style={{
            opacity: headerOpacity,
            transform: `translate3d(0, ${headerTranslateY.toFixed(1)}px, 0)`,
          }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-7 border-b border-divider-subtle transition-[opacity,transform] duration-150 ease-out"
        >
          <div className="space-y-2.5 max-w-3xl">
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green">
              01 · Explore Our Destinations
            </p>
            <h2
              id="explore-destinations-heading"
              className="font-display text-4xl sm:text-6xl text-ink leading-[1.02] flex flex-wrap items-baseline gap-x-4 gap-y-1"
            >
              {DESTINATIONS.map((dest) => {
                const isActive = focusedSlug === dest.slug;
                return (
                  <button
                    key={dest.slug}
                    type="button"
                    onMouseEnter={() => setFocusedSlug(dest.slug)}
                    onMouseLeave={() => setFocusedSlug(null)}
                    onClick={() => {
                      setRevealAll(true);
                      setFocusedSlug((prev) => (prev === dest.slug ? null : dest.slug));
                    }}
                    className={`relative pb-1 transition-colors duration-300 text-left ${
                      focusedSlug && !isActive
                        ? 'text-muted/55'
                        : isActive
                        ? 'text-brand-green'
                        : 'text-ink hover:text-brand-green'
                    }`}
                  >
                    <span>{dest.name}.</span>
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
              Three Himalayan kingdoms, one Kathmandu planning desk. Scroll to reveal each region or click any card to inspect packages and add directly to your Trip Cart.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto shrink-0">
            {!revealAll && effectiveProgress < 0.92 && (
              <button
                type="button"
                onClick={() => setRevealAll(true)}
                className="hidden lg:inline-flex px-3.5 py-2 rounded-full border border-divider-subtle bg-white/60 hover:border-ink text-xs font-medium text-ink transition-colors whitespace-nowrap"
              >
                Show All 3 Now
              </button>
            )}
            <Link
              to="/destinations"
              className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.2em] uppercase text-brand-green hover:text-ink transition-colors whitespace-nowrap"
            >
              <span>All Destinations</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 3-Pillar Cards Dealing One-by-One in 3D Perspective */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7"
          style={{ perspective: '1500px' }}
          onMouseLeave={() => setFocusedSlug(null)}
        >
          {DESTINATIONS.map((dest, idx) => {
            const destPackages = PACKAGES.filter((p) => p.destinationSlug === dest.slug);
            const topPackages = destPackages.slice(0, 3);
            const isSpotlight = focusedSlug === dest.slug;
            const isDimmed = focusedSlug !== null && !isSpotlight;

            // Sequential scroll window for each kingdom card (one by one)
            const windowStart = 0.08 + idx * 0.24;
            const windowSpan = 0.28;
            const localProgress = easeOutCubic((effectiveProgress - windowStart) / windowSpan);

            const translateY = (1 - localProgress) * 48;
            const translateZ = -(1 - localProgress) * 155;
            const rotateX = (1 - localProgress) * 15;
            const rotateY = (1 - localProgress) * (idx === 0 ? -9 : idx === 2 ? 9 : -4);
            const scale = 0.88 + localProgress * 0.12;
            const opacity = 0.22 + localProgress * 0.78;
            const isDealt = localProgress >= 0.96;
            const isCurrentlyDealing = localProgress > 0.08 && localProgress < 0.96;

            return (
              <div
                key={dest.slug}
                onMouseEnter={() => setFocusedSlug(dest.slug)}
                style={{
                  opacity,
                  transform: isDealt
                    ? undefined
                    : `translate3d(0, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  transformStyle: 'preserve-3d',
                }}
                className={`transition-[transform,opacity] duration-200 ease-out ${
                  isDealt
                    ? isSpotlight
                      ? 'scale-[1.02] z-10'
                      : isDimmed
                      ? 'opacity-70 scale-[0.985]'
                      : 'opacity-100 scale-100'
                    : ''
                }`}
              >
                <SpatialCard className="h-full" maxTilt={isDealt ? 4.5 : 0}>
                  <article
                    className={`group h-full flex flex-col justify-between rounded-2xl border overflow-hidden transition-all duration-300 ${
                      isSpotlight || isCurrentlyDealing
                        ? 'border-brand-green/60 bg-white shadow-[0_24px_56px_rgba(27,127,75,0.14)]'
                        : 'border-divider-subtle bg-white/60 shadow-[0_14px_38px_rgba(23,25,24,0.06)]'
                    }`}
                  >
                    <div>
                      <Link to={`/destinations/${dest.slug}`} className="block relative overflow-hidden">
                        <EditorialImage
                          src={dest.image}
                          alt={dest.imageAlt}
                          label={dest.name}
                          objectPosition={dest.imagePosition}
                          className="aspect-[16/9] w-full"
                          imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
                        />
                      </Link>

                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-muted tabular-nums">
                          <span>0{idx + 1} · {dest.name}</span>
                          <span className="text-brand-green font-medium">
                            {destPackages.length} {destPackages.length === 1 ? 'Package' : 'Packages'}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                            <Link
                              to={`/destinations/${dest.slug}`}
                              className="hover:text-brand-green transition-colors"
                            >
                              {dest.name}
                            </Link>
                          </h3>
                          <p className="text-xs sm:text-sm text-body mt-1 leading-relaxed line-clamp-2">
                            {dest.tagline}
                          </p>
                        </div>

                        {/* Featured Packages Inside Each Destination Card */}
                        <div className="pt-2.5 border-t border-divider-subtle space-y-1.5">
                          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                            Key Packages
                          </p>
                          <ul className="space-y-1">
                            {topPackages.map((pkg) => {
                              const inCart = isInCart(pkg.slug);
                              return (
                                <li
                                  key={pkg.slug}
                                  className="flex items-center justify-between gap-2 text-xs py-0.5"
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

                    <div className="px-5 py-3.5 border-t border-divider-subtle flex items-center justify-between gap-3">
                      <Link
                        to={`/tours?destination=${dest.slug}`}
                        className="text-xs font-medium text-ink hover:text-brand-green transition-colors whitespace-nowrap"
                      >
                        Browse {dest.name}
                      </Link>
                      <Link
                        to={`/destinations/${dest.slug}`}
                        aria-label={`Explore ${dest.name}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors whitespace-nowrap shrink-0"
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

        {/* Compact Quick Region Jump Bar */}
        <div className="mt-6 pt-5 border-t border-divider-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-muted shrink-0">
            <MapPin className="w-3.5 h-3.5 text-brand-green" />
            <span>Jump By Region</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_REGIONS.map((region) => (
              <Link
                key={region.label}
                to={`/tours?${region.query}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-divider-subtle bg-white/60 hover:bg-brand-green hover:text-white hover:border-brand-green text-xs font-medium text-ink transition-colors whitespace-nowrap"
              >
                <span>{region.label}</span>
                <span className="opacity-60 text-[10.5px]">({region.country})</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
