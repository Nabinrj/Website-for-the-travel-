import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';
import { ACTIVITIES, DESTINATIONS } from '../data/siteData';

const QUICK_PICKS = [
  { label: 'Everest Base Camp (15d)', to: '/tours/everest-base-camp-trek' },
  { label: 'Annapurna Heli (1d)', to: '/tours/annapurna-base-camp-helicopter-tour' },
  { label: 'Annapurna Trek (10d)', to: '/tours/annapurna-base-camp-trek' },
  { label: 'Bhutan Cultural (6d)', to: '/tours/bhutan-paro-punakha-discovery' },
  { label: 'Tibet Plateau (7d)', to: '/tours/tibet-lhasa-plateau-overland' },
];

export default function TripFinder() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState('');
  const [budget, setBudget] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set('destination', destination);
    if (activity) params.set('activity', activity);
    if (duration) params.set('duration', duration);
    if (budget) params.set('budget', budget);
    const query = params.toString();
    navigate(query ? `/tours?${query}` : '/tours');
  };

  return (
    <section
      aria-label="Trip Finder"
      className="relative z-30 -mt-14 sm:-mt-16 px-4 sm:px-8 lg:px-12 pb-10 sm:pb-14"
    >
      <div className="max-w-[1280px] mx-auto bg-canvas border border-divider-subtle rounded-2xl shadow-[0_24px_60px_rgba(23,25,24,0.14)] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-divider-subtle">
          <div className="flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-brand-green" />
            <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-body">
              Trip Finder · Filter Active Journeys
            </span>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] tracking-[0.18em] uppercase text-muted">
            Nepal · Bhutan · Tibet
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="finder-destination"
              className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted"
            >
              Destination
            </label>
            <select
              id="finder-destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white/75 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">All Destinations</option>
              {DESTINATIONS.map((dest) => (
                <option key={dest.slug} value={dest.slug}>
                  {dest.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="finder-activity"
              className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted"
            >
              Activity
            </label>
            <select
              id="finder-activity"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white/75 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">All Activities</option>
              {ACTIVITIES.map((act) => (
                <option key={act.slug} value={act.slug}>
                  {act.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="finder-duration"
              className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted"
            >
              Duration
            </label>
            <select
              id="finder-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white/75 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">Any Duration</option>
              <option value="short">1 – 3 Days</option>
              <option value="medium">4 – 10 Days</option>
              <option value="long">11+ Days</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="finder-budget"
              className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted"
            >
              Budget Per Person
            </label>
            <select
              id="finder-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white/75 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
            >
              <option value="">Any Budget</option>
              <option value="under-700">Under US$ 700</option>
              <option value="700-1200">US$ 700 – 1,200</option>
              <option value="over-1200">US$ 1,200+</option>
              <option value="on-request">Price on Request</option>
            </select>
          </div>

          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-brand-green text-white text-sm font-medium hover:bg-ink transition-colors inline-flex items-center justify-center gap-2 md:col-span-2 lg:col-span-1 whitespace-nowrap"
          >
            <span>Find Your Trip</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-4 pt-3.5 border-t border-divider-subtle flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
            Direct Routes:
          </span>
          {QUICK_PICKS.map((pick, idx) => (
            <span key={pick.to} className="inline-flex items-center gap-4">
              {idx > 0 && (
                <span aria-hidden="true" className="text-divider-subtle">
                  ·
                </span>
              )}
              <Link
                to={pick.to}
                className="font-medium text-ink hover:text-brand-green underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                {pick.label}
              </Link>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
