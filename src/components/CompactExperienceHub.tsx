import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Compass,
  Expand,
  Mountain,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import EditorialImage from './EditorialImage';
import SpatialCard from './SpatialCard';
import { usePreferences } from '../context/PreferencesContext';
import {
  ACTIVITIES,
  GALLERY_PLATES,
  JOURNEY_METRICS,
  OPERATIONAL_CREDENTIALS,
  PACKAGES,
  ROUTE_WAYPOINTS,
  SENSE_OF_PLACE,
  TRAVELLER_REVIEWS,
} from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

interface CompactExperienceHubProps {
  onOpenEnquiry: (packageSlug?: string) => void;
  onOpenLightbox: (index: number) => void;
}

type HubTabKey = 'activities' | 'routes' | 'trust' | 'plates';
type MapFilter = 'all' | 'trek' | 'heli';

const HUB_TABS: { key: HubTabKey; label: string; icon: typeof Compass }[] = [
  { key: 'activities', label: 'Experiences', icon: Mountain },
  { key: 'routes', label: 'Route Map', icon: Compass },
  { key: 'trust', label: 'Trust & Reviews', icon: ShieldCheck },
  { key: 'plates', label: 'Photo Plates', icon: Sparkles },
];

export default function CompactExperienceHub({
  onOpenEnquiry,
  onOpenLightbox,
}: CompactExperienceHubProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<HubTabKey>('activities');
  const [mapFilter, setMapFilter] = useState<MapFilter>('all');
  const [selectedWaypointId, setSelectedWaypointId] = useState<string>('wp-everest');
  const [counts, setCounts] = useState<number[]>(() =>
    JOURNEY_METRICS.map((m) => m.value)
  );
  const { formatPerPerson } = usePreferences();

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) {
      setCounts(JOURNEY_METRICS.map((m) => m.value));
      return;
    }

    const state = JOURNEY_METRICS.map(() => ({ val: 0 }));

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          JOURNEY_METRICS.forEach((metric, index) => {
            gsap.to(state[index], {
              val: metric.value,
              duration: 1.2,
              ease: 'power2.out',
              onUpdate: () => {
                setCounts((prev) => {
                  const next = [...prev];
                  next[index] = Math.round(state[index].val);
                  return next;
                });
              },
            });
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const visibleWaypoints = useMemo(() => {
    if (mapFilter === 'all') return ROUTE_WAYPOINTS;
    return ROUTE_WAYPOINTS.filter(
      (wp) =>
        wp.id === 'wp-kathmandu' ||
        wp.mode === mapFilter ||
        (mapFilter === 'trek' && wp.id === 'wp-annapurna')
    );
  }, [mapFilter]);

  const activeWaypoint = useMemo(() => {
    return (
      visibleWaypoints.find((w) => w.id === selectedWaypointId) ??
      visibleWaypoints[0] ??
      ROUTE_WAYPOINTS[0]
    );
  }, [visibleWaypoints, selectedWaypointId]);

  const regionPackages = useMemo(() => {
    return PACKAGES.filter((pkg) => activeWaypoint.packageSlugs.includes(pkg.slug));
  }, [activeWaypoint]);

  const ktm = ROUTE_WAYPOINTS[0];

  return (
    <section
      id="activities"
      ref={sectionRef}
      aria-label="Experiences, Regions and Kathmandu Trust"
      className="bg-canvas border-t border-divider-subtle py-14 sm:py-18 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto space-y-8">
        {/* Top Compact 4-Metric Trust Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {JOURNEY_METRICS.map((metric, idx) => (
            <div
              key={metric.id}
              className="rounded-2xl border border-divider-subtle bg-white/55 px-5 py-4 flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-3xl sm:text-4xl text-ink tabular-nums leading-none">
                  {counts[idx]}
                  <span className="text-bronze">{metric.suffix}</span>
                </p>
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-brand-green">
                  {metric.label}
                </span>
              </div>
              <p className="text-xs text-body leading-snug line-clamp-2">
                {metric.description}
              </p>
            </div>
          ))}
        </div>

        {/* Unified Section Header & Card Deck Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-divider-subtle">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green mb-1.5">
              06 · Experiences · Corridors · Kathmandu Desk
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink leading-none">
              Guides, Routes &amp; Provenance
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Explore experiences, routes, trust credentials, and photo plates"
            className="flex flex-wrap items-center gap-1.5 bg-canvas-secondary/50 border border-divider-subtle p-1.5 rounded-2xl self-start lg:self-auto"
          >
            {HUB_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-ink text-canvas shadow-sm'
                      : 'text-body hover:text-ink hover:bg-white/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: 5 Activities Card Deck */}
        {activeTab === 'activities' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {ACTIVITIES.map((activity, idx) => {
              const sense = SENSE_OF_PLACE[idx] ?? SENSE_OF_PLACE[0];
              return (
                <SpatialCard key={activity.id} className="h-full" maxTilt={4}>
                  <Link
                    to={`/tours?activity=${encodeURIComponent(activity.slug)}`}
                    className="group h-full flex flex-col justify-between rounded-2xl border border-divider-subtle bg-white/60 hover:bg-white hover:border-brand-green/55 overflow-hidden shadow-[0_12px_30px_rgba(23,25,24,0.05)] transition-all duration-300"
                  >
                    <div>
                      <EditorialImage
                        src={activity.image}
                        alt={activity.imageAlt}
                        label={activity.name}
                        objectPosition={activity.imagePosition}
                        className="aspect-[4/3] w-full"
                        imgClassName="transition-transform duration-700 group-hover:scale-[1.06]"
                      />
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                          <span>0{idx + 1}</span>
                          <span className="text-bronze truncate max-w-[130px]">
                            {sense.title}
                          </span>
                        </div>
                        <h3 className="font-display text-2xl text-ink group-hover:text-brand-green transition-colors leading-tight">
                          {activity.name}
                        </h3>
                        <p className="text-xs text-body leading-relaxed line-clamp-3">
                          {activity.detail}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-divider-subtle flex items-center justify-between text-xs font-medium text-ink group-hover:text-brand-green">
                      <span>Explore Trips</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </SpatialCard>
              );
            })}
          </div>
        )}

        {/* Tab 2: Compact Interactive Route Map + Region Inspector */}
        {activeTab === 'routes' && (
          <div id="route" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 rounded-2xl border border-divider-subtle bg-white/60 p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-divider-subtle">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  <Compass className="w-3.5 h-3.5 text-brand-green" />
                  <span>Nepal Corridors · Kathmandu Hub</span>
                </span>

                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-canvas border border-divider-subtle">
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'trek', label: 'Treks' },
                      { key: 'heli', label: 'Heli' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMapFilter(tab.key)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        mapFilter === tab.key
                          ? 'bg-ink text-canvas'
                          : 'text-body hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="my-3">
                <svg
                  viewBox="0 0 960 440"
                  role="img"
                  aria-label="Illustrative map of Nepal journey regions connecting Kathmandu to Mustang, Annapurna, Manaslu, and Everest"
                  className="w-full h-auto rounded-xl bg-canvas-secondary/35 border border-divider-subtle"
                >
                  <g stroke="rgba(23,25,24,0.08)" strokeWidth="1">
                    {[160, 320, 480, 640, 800].map((x) => (
                      <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={440} />
                    ))}
                    {[88, 176, 264, 352].map((y) => (
                      <line key={`hy-${y}`} x1={0} y1={y} x2={960} y2={y} />
                    ))}
                  </g>

                  <g fill="none" stroke="rgba(154,128,100,0.28)" strokeWidth="1.2">
                    <path d="M 70 190 Q 210 95 380 135 T 680 170 T 900 205" />
                    <path d="M 90 235 Q 250 150 420 190 T 730 215 T 880 250" />
                    <path d="M 120 300 Q 300 245 480 275 T 850 325" />
                  </g>

                  <g fill="none" strokeWidth="1.8" strokeDasharray="5 5">
                    {visibleWaypoints
                      .filter((wp) => wp.id !== ktm.id)
                      .map((wp) => {
                        const isActive = wp.id === activeWaypoint.id;
                        return (
                          <path
                            key={`line-${wp.id}`}
                            d={`M ${ktm.x} ${Math.min(400, ktm.y)} Q ${(ktm.x + wp.x) / 2} ${
                              Math.min(ktm.y, wp.y) - 35
                            } ${wp.x} ${Math.min(400, wp.y)}`}
                            stroke={isActive ? '#1B7F4B' : 'rgba(23,25,24,0.28)'}
                          />
                        );
                      })}
                  </g>

                  {visibleWaypoints.map((wp) => {
                    const isActive = wp.id === activeWaypoint.id;
                    const isStart = wp.id === ktm.id;
                    const cy = Math.min(400, wp.y);
                    return (
                      <g
                        key={wp.id}
                        transform={`translate(${wp.x}, ${cy})`}
                        onClick={() => setSelectedWaypointId(wp.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedWaypointId(wp.id);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isActive}
                        aria-label={`Select ${wp.name}`}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle
                          r={isActive ? 20 : 14}
                          fill={isActive ? 'rgba(27,127,75,0.18)' : 'rgba(154,128,100,0.12)'}
                        />
                        <circle
                          r={isActive ? 8.5 : 6.5}
                          fill={isActive ? '#1B7F4B' : isStart ? '#9A8064' : '#171918'}
                          stroke="#E7E3DA"
                          strokeWidth="2.5"
                        />
                        <text
                          y={-16}
                          textAnchor="middle"
                          className="fill-ink font-mono text-[11px] font-medium tracking-[0.12em] uppercase"
                        >
                          {wp.code} · {wp.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <p className="font-mono text-[10.5px] text-muted">
                Illustrative cartography. Click any region node to inspect matching departures.
              </p>
            </div>

            <aside className="lg:col-span-4 rounded-2xl border border-divider-subtle bg-white/60 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-divider-subtle pb-3 font-mono text-[10.5px] tracking-[0.18em] uppercase text-muted tabular-nums">
                  <span className="text-bronze">{activeWaypoint.code} · Region</span>
                  <span>{activeWaypoint.coordinates}</span>
                </div>

                <div>
                  <h3 className="font-display text-3xl text-ink">{activeWaypoint.name}</h3>
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-brand-green mt-0.5">
                    {activeWaypoint.regionLabel}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-body leading-relaxed">
                  {activeWaypoint.summary}
                </p>

                <div className="pt-3 border-t border-divider-subtle space-y-2">
                  {regionPackages.slice(0, 3).map((pkg) => (
                    <Link
                      key={pkg.id}
                      to={`/tours/${pkg.slug}`}
                      className="block p-3 rounded-xl bg-canvas-secondary/45 border border-divider-subtle hover:border-brand-green/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg text-ink leading-tight">
                          {pkg.title}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted shrink-0" />
                      </div>
                      <div className="flex items-center justify-between text-xs text-body mt-1 tabular-nums">
                        <span>{pkg.durationDays} Days</span>
                        <span className="font-semibold text-ink">
                          {formatPerPerson(pkg.priceUsd)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenEnquiry(regionPackages[0]?.slug)}
                className="w-full py-2.5 px-5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors"
              >
                Enquire About {activeWaypoint.name}
              </button>
            </aside>
          </div>
        )}

        {/* Tab 3: Kathmandu Operational Trust + Traveller Notes */}
        {activeTab === 'trust' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {OPERATIONAL_CREDENTIALS.map((cred) => (
                <div
                  key={cred.id}
                  className="rounded-2xl border border-divider-subtle bg-white/60 p-5 space-y-2"
                >
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-bronze">
                    {cred.label}
                  </p>
                  <h3 className="font-display text-2xl text-ink leading-tight">
                    {cred.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-body leading-relaxed">
                    {cred.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {TRAVELLER_REVIEWS.map((review) => (
                <blockquote
                  key={review.id}
                  className="rounded-2xl border border-divider-subtle bg-canvas-secondary/35 p-5 flex flex-col justify-between gap-4"
                >
                  <p className="font-display italic text-lg sm:text-xl text-ink leading-relaxed">
                    “{review.quote}”
                  </p>
                  <footer className="pt-3 border-t border-divider-subtle space-y-0.5">
                    <p className="text-xs font-semibold text-ink">
                      {review.author} · <span className="font-normal text-body">{review.origin}</span>
                    </p>
                    <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-brand-green">
                      {review.journey} · {review.season}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: 6 Exhibition Plates Grid */}
        {activeTab === 'plates' && (
          <div id="gallery" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GALLERY_PLATES.map((plate, index) => (
              <SpatialCard key={plate.id} maxTilt={4}>
                <button
                  type="button"
                  onClick={() => onOpenLightbox(index)}
                  className="group text-left w-full rounded-2xl border border-divider-subtle bg-white/60 p-3 hover:border-brand-green/50 transition-colors"
                >
                  <div className="relative overflow-hidden rounded-xl">
                    <EditorialImage
                      src={plate.image}
                      alt={plate.imageAlt}
                      label={plate.title}
                      className="aspect-[16/10] w-full"
                      imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                    <div className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-ink/75 text-canvas flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="pt-3 px-1 space-y-1">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                      <span>{plate.plateNumber}</span>
                      <span>{plate.region}</span>
                    </div>
                    <h3 className="font-display text-xl text-ink group-hover:text-brand-green transition-colors">
                      {plate.title}
                    </h3>
                  </div>
                </button>
              </SpatialCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
