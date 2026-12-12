import { Link } from 'react-router-dom';
import { MapPin, ArrowUpRight } from 'lucide-react';
import EditorialImage from './EditorialImage';
import { MEDIA } from '../data/siteData';

export default function LocationStory() {
  return (
    <section
      id="location"
      className="bg-canvas-secondary/35 border-t border-divider-subtle py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-divider-subtle pb-5 mb-12 gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              08 · Destination
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              Annapurna, Nepal
            </h2>
          </div>
          <Link
            to="/destinations/nepal"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] uppercase text-brand-green hover:text-ink transition-colors whitespace-nowrap"
          >
            <span>Explore Nepal</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Feature Image (16:8 / 21:9) */}
        <div className="relative rounded-2xl overflow-hidden border border-divider-subtle shadow-xl mb-10 sm:mb-12">
          <EditorialImage
            src={MEDIA.annapurnaHeli}
            alt="Helicopter flying over snow-covered Annapurna Sanctuary ridges at golden hour"
            label="Annapurna, Nepal"
            className="aspect-[16/9] sm:aspect-[21/9] w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-gradient-to-t from-ink/70 via-transparent to-transparent pointer-events-none"
          />
          <div className="absolute top-5 left-5 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-canvas/92 text-ink border border-divider-subtle text-xs font-medium shadow-md">
            <MapPin className="w-3.5 h-3.5 text-brand-green" />
            <span>Annapurna Sanctuary · Nepal</span>
          </div>
        </div>

        {/* Four Metrics from Live Package Data */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="border-t border-divider-subtle pt-5 space-y-1.5">
            <p className="font-display text-4xl text-ink tabular-nums">10 Days</p>
            <p className="text-sm text-body">Annapurna Base Camp Trek</p>
          </div>
          <div className="border-t border-divider-subtle pt-5 space-y-1.5">
            <p className="font-display text-4xl text-ink tabular-nums">1 Day</p>
            <p className="text-sm text-body">Annapurna Base Camp Helicopter Tour</p>
          </div>
          <div className="border-t border-divider-subtle pt-5 space-y-1.5">
            <p className="font-display text-4xl text-ink tabular-nums">US$ 600</p>
            <p className="text-sm text-body">Trek price per person</p>
          </div>
          <div className="border-t border-divider-subtle pt-5 space-y-1.5">
            <p className="font-display text-4xl text-bronze">On Request</p>
            <p className="text-sm text-body">Helicopter tour price</p>
          </div>
        </div>
      </div>
    </section>
  );
}
