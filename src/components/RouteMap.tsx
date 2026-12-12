import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { PACKAGES, ROUTE_WAYPOINTS } from '../data/siteData';

interface RouteMapProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

type MapFilter = 'all' | 'trek' | 'heli';

export default function RouteMap({ onOpenEnquiry }: RouteMapProps) {
  const [filter, setFilter] = useState<MapFilter>('all');
  const [selectedId, setSelectedId] = useState<string>('wp-everest');
  const { formatPerPerson } = usePreferences();

  const visibleWaypoints = useMemo(() => {
    if (filter === 'all') return ROUTE_WAYPOINTS;
    return ROUTE_WAYPOINTS.filter(
      (wp) => wp.id === 'wp-kathmandu' || wp.mode === filter || (filter === 'trek' && wp.id === 'wp-annapurna')
    );
  }, [filter]);

  const activeWaypoint = useMemo(() => {
    return (
      visibleWaypoints.find((w) => w.id === selectedId) ??
      visibleWaypoints[0] ??
      ROUTE_WAYPOINTS[0]
    );
  }, [visibleWaypoints, selectedId]);

  const regionPackages = useMemo(() => {
    return PACKAGES.filter((pkg) =>
      activeWaypoint.packageSlugs.includes(pkg.slug)
    );
  }, [activeWaypoint]);

  const ktm = ROUTE_WAYPOINTS[0];

  return (
    <section
      id="route"
      className="bg-canvas-secondary/40 border-t border-divider-subtle py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between border-b border-divider-subtle pb-6 mb-12 gap-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              07 · Journey Cartography &amp; Record
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              The Regions
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter regional routes"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-canvas border border-divider-subtle self-start lg:self-auto"
          >
            {(
              [
                { key: 'all', label: 'All Journeys' },
                { key: 'trek', label: 'Treks' },
                { key: 'heli', label: 'Helicopter' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={filter === tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  filter === tab.key
                    ? 'bg-ink text-canvas'
                    : 'text-body hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 8-Column Map + 4-Column Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Map Canvas */}
          <div className="lg:col-span-8 rounded-2xl border border-divider-subtle bg-canvas p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-divider-subtle text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
              <span className="inline-flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-brand-green" />
                <span>Nepal Himalayan Corridors</span>
              </span>
              <span>Kathmandu Hub · 27°42′N</span>
            </div>

            <div className="relative my-4">
              <svg
                viewBox="0 0 960 480"
                role="img"
                aria-label="Illustrative map of Nepal journey regions connecting Kathmandu to Mustang, Annapurna, Manaslu, and Everest"
                className="w-full h-auto rounded-xl bg-canvas-secondary/35 border border-divider-subtle"
              >
                {/* Cartographic Grid */}
                <g stroke="rgba(23,25,24,0.08)" strokeWidth="1">
                  {[120, 240, 360, 480, 600, 720, 840].map((x) => (
                    <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={480} />
                  ))}
                  {[96, 192, 288, 384].map((y) => (
                    <line key={`hy-${y}`} x1={0} y1={y} x2={960} y2={y} />
                  ))}
                </g>

                {/* Topographic Ridges (Illustrative Contours) */}
                <g fill="none" stroke="rgba(154,128,100,0.28)" strokeWidth="1.2">
                  <path d="M 70 210 Q 210 110 380 150 T 680 185 T 900 220" />
                  <path d="M 90 250 Q 250 165 420 205 T 730 230 T 880 265" />
                  <path d="M 110 305 Q 290 245 480 280 T 760 295 T 870 335" />
                  <path d="M 140 375 Q 340 340 530 370 T 820 390" />
                </g>

                {/* Dashed Connectors from Kathmandu */}
                <g fill="none" strokeWidth="1.6" strokeDasharray="5 5">
                  {visibleWaypoints
                    .filter((wp) => wp.id !== ktm.id)
                    .map((wp) => {
                      const isActive = wp.id === activeWaypoint.id;
                      return (
                        <path
                          key={`line-${wp.id}`}
                          d={`M ${ktm.x} ${ktm.y} Q ${(ktm.x + wp.x) / 2} ${
                            Math.min(ktm.y, wp.y) - 35
                          } ${wp.x} ${wp.y}`}
                          stroke={isActive ? '#9A8064' : 'rgba(23,25,24,0.28)'}
                        />
                      );
                    })}
                </g>

                {/* Waypoint Nodes */}
                {visibleWaypoints.map((wp) => {
                  const isActive = wp.id === activeWaypoint.id;
                  const isStart = wp.id === ktm.id;
                  return (
                    <g
                      key={wp.id}
                      transform={`translate(${wp.x}, ${wp.y})`}
                      onClick={() => setSelectedId(wp.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(wp.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-pressed={isActive}
                      aria-label={`Select ${wp.name}`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <circle
                        r={isActive ? 22 : 16}
                        fill={
                          isActive
                            ? 'rgba(154,128,100,0.22)'
                            : 'rgba(27,127,75,0.1)'
                        }
                      />
                      <circle
                        r={isActive ? 9 : 7}
                        fill={isActive ? '#9A8064' : isStart ? '#1B7F4B' : '#171918'}
                        stroke="#E7E3DA"
                        strokeWidth="2.5"
                      />
                      <text
                        y={-18}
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

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-divider-subtle text-xs text-muted">
              <span className="font-mono text-[11px]">
                Illustrative map. Not a verified flight route.
              </span>
              <span>Select any region node to inspect active packages.</span>
            </div>
          </div>

          {/* 4-Column Inspector */}
          <aside className="lg:col-span-4 rounded-2xl border border-divider-subtle bg-canvas p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-divider-subtle pb-4">
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-bronze">
                  {activeWaypoint.code} · Region Inspector
                </span>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {activeWaypoint.coordinates}
                </span>
              </div>

              <div>
                <h3 className="font-display text-3xl text-ink">
                  {activeWaypoint.name}
                </h3>
                <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-brand-green mt-1">
                  {activeWaypoint.regionLabel}
                </p>
              </div>

              <p className="text-sm text-body leading-relaxed">
                {activeWaypoint.summary}
              </p>

              <div className="pt-4 border-t border-divider-subtle space-y-3">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                  Packages in this Region
                </p>

                <div className="space-y-3">
                  {regionPackages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="p-3.5 rounded-xl bg-canvas-secondary/40 border border-divider-subtle space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/tours/${pkg.slug}`}
                          className="font-display text-xl text-ink hover:text-brand-green transition-colors leading-tight"
                        >
                          {pkg.title}
                        </Link>
                        <ArrowUpRight className="w-4 h-4 text-muted shrink-0 mt-1" />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-body tabular-nums">
                        <span>{pkg.durationDays} Days</span>
                        <span className="font-medium text-ink">
                          {formatPerPerson(pkg.priceUsd)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-divider-subtle flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenEnquiry(regionPackages[0]?.slug)}
                className="flex-1 py-3 px-5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors whitespace-nowrap"
              >
                Enquire About {activeWaypoint.name}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
