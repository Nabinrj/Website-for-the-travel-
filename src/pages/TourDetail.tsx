import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Compass,
  MessageCircle,
  Minus,
  Mountain,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import CurrencySwitcher from '../components/CurrencySwitcher';
import EditorialImage from '../components/EditorialImage';
import { useCart } from '../context/CartContext';
import {
  calculateAdjustedPerPersonUsd,
  usePreferences,
  type DepartureMode,
} from '../context/PreferencesContext';
import { PACKAGES } from '../data/siteData';
import { buildWhatsAppUrl } from '../utils/formatters';

interface TourDetailProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function TourDetail({ onOpenEnquiry }: TourDetailProps) {
  const { slug } = useParams<{ slug: string }>();
  const pkg = PACKAGES.find((p) => p.slug === slug);
  const { isInCart, addToCart, openCart } = useCart();
  const { formatPerPerson, formatTotal, isIndicativeCurrency } = usePreferences();

  const [travellers, setTravellers] = useState(2);
  const [departureMode, setDepartureMode] = useState<DepartureMode>('shared');
  const [openDays, setOpenDays] = useState<Record<number, boolean>>({ 0: true });
  const [activeStageIdx, setActiveStageIdx] = useState<number | null>(null);

  if (!pkg) {
    return (
      <main className="bg-canvas min-h-[70vh] py-24 px-5 sm:px-8 lg:px-12 flex items-center justify-center">
        <div className="max-w-lg text-center space-y-5">
          <p className="font-mono text-xs tracking-[0.22em] uppercase text-muted">
            Journey Not Found
          </p>
          <h1 className="font-display text-4xl text-ink">
            We couldn’t locate that itinerary.
          </h1>
          <Link
            to="/tours"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Journeys</span>
          </Link>
        </div>
      </main>
    );
  }

  const isHeli = pkg.activitySlug === 'helicopter-tours';
  const perPersonUsd = calculateAdjustedPerPersonUsd(
    pkg.priceUsd,
    travellers,
    departureMode
  );
  const totalUsd = perPersonUsd > 0 ? perPersonUsd * travellers : 0;

  const allExpanded = pkg.itinerary.every((_, idx) => Boolean(openDays[idx]));
  const toggleDay = (idx: number) => {
    setOpenDays((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };
  const toggleAllDays = () => {
    const nextState: Record<number, boolean> = {};
    const targetOpen = !allExpanded;
    pkg.itinerary.forEach((_, idx) => {
      nextState[idx] = targetOpen;
    });
    setOpenDays(nextState);
  };

  // Compute SVG points for Elevation Profile
  const profile = pkg.elevationProfile;
  const chartWidth = 640;
  const chartHeight = 190;
  const padX = 36;
  const padTop = 26;
  const padBottom = 38;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padTop - padBottom;
  const minMeters = Math.min(...profile.map((p) => p.meters));
  const maxMeters = Math.max(...profile.map((p) => p.meters));
  const meterSpan = Math.max(400, maxMeters - minMeters);

  const coords = profile.map((point, idx) => {
    const x =
      profile.length > 1
        ? padX + (idx / (profile.length - 1)) * innerW
        : padX + innerW / 2;
    const normY = (point.meters - minMeters) / meterSpan;
    const y = padTop + (1 - normY) * innerH;
    return { ...point, x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${
          chartHeight - padBottom
        } L ${coords[0].x.toFixed(1)} ${chartHeight - padBottom} Z`
      : '';

  return (
    <main className="bg-canvas min-h-screen py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/tours"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Journeys</span>
          </Link>

          <CurrencySwitcher />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <EditorialImage
              src={pkg.image}
              alt={pkg.imageAlt}
              label={pkg.title}
              objectPosition={pkg.imagePosition}
              className="aspect-[16/10] w-full rounded-2xl shadow-xl"
            />

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.22em] uppercase text-bronze">
                <span>{pkg.destination}</span>
                <span aria-hidden="true">·</span>
                <span>{pkg.region}</span>
                <span aria-hidden="true">·</span>
                <span>{pkg.activity}</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl text-ink leading-[1.06]">
                {pkg.title}
              </h1>
              <p className="text-base sm:text-lg text-body-deep leading-relaxed">
                {pkg.description}
              </p>
            </div>

            {/* Quick Trip Facts Grid (Zero-Pill Clean Spec Strip) */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-5 border-y border-divider-subtle">
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                  <Clock className="w-3.5 h-3.5 text-brand-green" />
                  <span>Duration</span>
                </dt>
                <dd className="text-sm sm:text-base font-medium text-ink tabular-nums">
                  {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                  <Mountain className="w-3.5 h-3.5 text-bronze" />
                  <span>Max Altitude</span>
                </dt>
                <dd className="text-sm sm:text-base font-medium text-ink tabular-nums">
                  {pkg.maxElevationM.toLocaleString()} m
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                  <Calendar className="w-3.5 h-3.5 text-brand-green" />
                  <span>Best Season</span>
                </dt>
                <dd className="text-sm font-medium text-ink">{pkg.bestSeasons}</dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                  <Compass className="w-3.5 h-3.5 text-bronze" />
                  <span>Grade</span>
                </dt>
                <dd className="text-sm font-medium text-ink">{pkg.difficulty}</dd>
              </div>
            </dl>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h2 className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted mb-4">
                  Journey Highlights
                </h2>
                <ul className="space-y-2.5 text-sm text-body">
                  {pkg.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted mb-4">
                  Coordinated Support
                </h2>
                <ul className="space-y-2.5 text-sm text-body">
                  {pkg.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-bronze shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Elevation & Route Profile SVG */}
            <section
              aria-labelledby="elevation-profile-heading"
              className="rounded-2xl border border-divider-subtle bg-white/55 p-5 sm:p-7 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-divider-subtle pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-brand-green">
                    Altitude &amp; Pacing Profile
                  </p>
                  <h2 id="elevation-profile-heading" className="font-display text-2xl text-ink">
                    Elevation Across Key Stages
                  </h2>
                </div>
                <p className="font-mono text-xs text-muted tabular-nums">
                  {activeStageIdx !== null && coords[activeStageIdx]
                    ? `${coords[activeStageIdx].stage}: ${coords[
                        activeStageIdx
                      ].meters.toLocaleString()} m`
                    : `Peak: ${maxMeters.toLocaleString()} m`}
                </p>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full min-w-[440px] h-auto select-none"
                  role="img"
                  aria-label={`Elevation profile for ${pkg.title} reaching ${maxMeters} meters`}
                >
                  <defs>
                    <linearGradient id="elevFillGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1B7F4B" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#9A8064" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="elevStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#9A8064" />
                      <stop offset="50%" stopColor="#1B7F4B" />
                      <stop offset="100%" stopColor="#9A8064" />
                    </linearGradient>
                  </defs>

                  {/* Baseline gridlines */}
                  {[0, 0.5, 1].map((t) => {
                    const y = padTop + t * innerH;
                    const altLabel = Math.round(maxMeters - t * meterSpan);
                    return (
                      <g key={t}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartWidth - padX}
                          y2={y}
                          stroke="rgba(23,25,24,0.08)"
                          strokeDasharray="3 4"
                        />
                        <text
                          x={padX - 6}
                          y={y + 3}
                          textAnchor="end"
                          className="fill-muted text-[9px] font-mono"
                        >
                          {altLabel}m
                        </text>
                      </g>
                    );
                  })}

                  {areaPath && <path d={areaPath} fill="url(#elevFillGrad)" />}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="url(#elevStrokeGrad)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {coords.map((pt, idx) => {
                    const isPeak = pt.meters === maxMeters;
                    const isActive = activeStageIdx === idx;
                    return (
                      <g
                        key={`${pt.stage}-${idx}`}
                        className="cursor-pointer"
                        onMouseEnter={() => setActiveStageIdx(idx)}
                        onMouseLeave={() => setActiveStageIdx(null)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive || isPeak ? 5.5 : 4}
                          fill={isPeak ? '#1B7F4B' : '#F4EFE6'}
                          stroke={isPeak ? '#F4EFE6' : '#1B7F4B'}
                          strokeWidth="2"
                        />
                        <text
                          x={pt.x}
                          y={chartHeight - 14}
                          textAnchor="middle"
                          className={`text-[9.5px] font-mono ${
                            isActive || isPeak ? 'fill-ink font-semibold' : 'fill-muted'
                          }`}
                        >
                          {pt.stage}
                        </text>
                        <text
                          x={pt.x}
                          y={pt.y - 10}
                          textAnchor="middle"
                          className={`text-[9px] font-mono ${
                            isActive || isPeak ? 'fill-brand-green font-semibold' : 'fill-ink/60'
                          }`}
                        >
                          {pt.meters.toLocaleString()}m
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* Day-by-Day Itinerary Accordion */}
            <section aria-labelledby="itinerary-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-divider-subtle">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-brand-green">
                    Route Schedule
                  </p>
                  <h2 id="itinerary-heading" className="font-display text-3xl text-ink">
                    Day-by-Day Itinerary
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={toggleAllDays}
                  className="font-mono text-[11px] tracking-[0.16em] uppercase text-ink hover:text-brand-green transition-colors whitespace-nowrap"
                >
                  {allExpanded ? 'Collapse All' : 'Expand All'}
                </button>
              </div>

              <div className="divide-y divide-divider-subtle border border-divider-subtle rounded-2xl bg-white/45 overflow-hidden">
                {pkg.itinerary.map((step, idx) => {
                  const isOpen = Boolean(openDays[idx]);
                  return (
                    <div key={`${step.day}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => toggleDay(idx)}
                        aria-expanded={isOpen}
                        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-canvas-secondary/35 transition-colors"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] uppercase text-muted tabular-nums">
                            <span className="text-brand-green font-semibold">{step.day}</span>
                            {typeof step.elevationM === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{step.elevationM.toLocaleString()} m</span>
                              </>
                            )}
                          </div>
                          <p className="font-display text-xl text-ink leading-snug">
                            {step.title}
                          </p>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-brand-green' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-5 text-sm text-body leading-relaxed">
                          {step.detail}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Sticky Booking & Group Estimator Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-divider-subtle bg-canvas-secondary/45 p-6 sm:p-8 space-y-6">
            <div className="border-b border-divider-subtle pb-4 space-y-1">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                Kathmandu Operations Desk
              </p>
              <p className="font-display text-3xl text-ink tabular-nums">
                {perPersonUsd > 0 ? formatPerPerson(perPersonUsd) : 'Price on request'}
              </p>
              {totalUsd > 0 && (
                <p className="text-xs text-body tabular-nums">
                  Estimated group total ({travellers} {travellers === 1 ? 'person' : 'people'}):{' '}
                  <strong className="text-ink">{formatTotal(totalUsd)}</strong>
                </p>
              )}
              {isIndicativeCurrency && perPersonUsd > 0 && (
                <p className="text-[11px] text-muted">
                  Indicative display currency conversion.
                </p>
              )}
            </div>

            {/* Departure Format & Group Size Calculator */}
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                  Departure Format
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-canvas border border-divider-subtle">
                  <button
                    type="button"
                    onClick={() => setDepartureMode('shared')}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      departureMode === 'shared'
                        ? 'bg-brand-green text-white'
                        : 'text-body hover:text-ink'
                    }`}
                  >
                    {isHeli ? 'Shared Seat' : 'Shared Group'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepartureMode('private')}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      departureMode === 'private'
                        ? 'bg-ink text-canvas'
                        : 'text-body hover:text-ink'
                    }`}
                  >
                    {isHeli ? 'Private Charter' : 'Private Departure'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-2 border-y border-divider-subtle">
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                    Travellers
                  </span>
                  <span className="text-xs text-body">
                    {travellers >= 6 && departureMode === 'shared'
                      ? 'Group value rate applied'
                      : travellers === 1
                      ? 'Solo supplement applied'
                      : 'Standard group tier'}
                  </span>
                </div>

                <div className="inline-flex items-center rounded-full border border-divider-subtle bg-canvas">
                  <button
                    type="button"
                    onClick={() => setTravellers((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease travellers"
                    className="w-9 h-9 flex items-center justify-center text-ink hover:text-brand-green"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-ink tabular-nums">
                    {travellers}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTravellers((prev) => Math.min(30, prev + 1))}
                    aria-label="Increase travellers"
                    className="w-9 h-9 flex items-center justify-center text-ink hover:text-brand-green"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <dl className="divide-y divide-divider-subtle text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-muted">Destination</dt>
                <dd className="font-medium text-ink">{pkg.destination}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-muted">Region</dt>
                <dd className="font-medium text-ink">{pkg.region}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-muted">Activity</dt>
                <dd className="font-medium text-ink">{pkg.activity}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-muted">Duration</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'}
                </dd>
              </div>
            </dl>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  isInCart(pkg.slug)
                    ? openCart()
                    : addToCart(pkg.slug, travellers, departureMode)
                }
                className={`w-full py-3.5 px-6 rounded-full text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 ${
                  isInCart(pkg.slug)
                    ? 'bg-brand-green text-white hover:bg-ink'
                    : 'bg-ink text-canvas hover:bg-brand-green'
                }`}
              >
                {isInCart(pkg.slug) ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>In Trip Cart · View Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add {travellers} Pax to Trip Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  addToCart(pkg.slug, travellers, departureMode);
                  onOpenEnquiry(pkg.slug);
                }}
                className="w-full py-3.5 px-6 rounded-full border border-ink text-ink text-sm font-medium hover:bg-ink hover:text-canvas transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Plan This Journey</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Hello Galaxy World Travels, I would like details for ${pkg.title} (${
                    departureMode === 'private' ? 'Private' : 'Shared'
                  }, ${travellers} pax${totalUsd > 0 ? `, est. ${formatTotal(totalUsd)}` : ''}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-full border border-brand-green text-brand-green text-sm font-medium hover:bg-brand-green hover:text-white transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              Detailed day-by-day trail schedules and seasonal weather advice are shared by our Thamel desk upon enquiry.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
