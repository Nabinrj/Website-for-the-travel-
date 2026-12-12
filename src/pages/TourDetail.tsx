import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from 'lucide-react';
import EditorialImage from '../components/EditorialImage';
import { PACKAGES } from '../data/siteData';
import { buildWhatsAppUrl, formatPrice } from '../utils/formatters';

interface TourDetailProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function TourDetail({ onOpenEnquiry }: TourDetailProps) {
  const { slug } = useParams<{ slug: string }>();
  const pkg = PACKAGES.find((p) => p.slug === slug);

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

  return (
    <main className="bg-canvas min-h-screen py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <Link
          to="/tours"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Journeys</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <EditorialImage
              src={pkg.image}
              alt={pkg.imageAlt}
              label={pkg.title}
              objectPosition={pkg.imagePosition}
              className="aspect-[16/10] w-full rounded-2xl shadow-xl"
            />

            <div className="space-y-4 pt-2">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-bronze">
                {pkg.destination} · {pkg.region} · {pkg.activity}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-ink leading-[1.06]">
                {pkg.title}
              </h1>
              <p className="text-base sm:text-lg text-body-deep leading-relaxed">
                {pkg.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-divider-subtle">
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
          </div>

          {/* Sticky Booking Summary Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 rounded-2xl border border-divider-subtle bg-canvas-secondary/45 p-6 sm:p-8 space-y-6">
            <div className="border-b border-divider-subtle pb-4">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                Kathmandu Operations Desk
              </p>
              <p className="font-display text-3xl text-ink mt-1">
                {formatPrice(pkg.priceUsd)}
              </p>
            </div>

            <dl className="divide-y divide-divider-subtle text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-muted">Destination</dt>
                <dd className="font-medium text-ink">{pkg.destination}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-muted">Region</dt>
                <dd className="font-medium text-ink">{pkg.region}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-muted">Activity</dt>
                <dd className="font-medium text-ink">{pkg.activity}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-muted">Duration</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'}
                </dd>
              </div>
            </dl>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenEnquiry(pkg.slug)}
                className="w-full py-3.5 px-6 rounded-full bg-ink text-canvas text-sm font-medium hover:bg-brand-green transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Plan This Journey</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Hello Galaxy World Travels, I would like details and dates for: ${pkg.title}`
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
              Detailed day-by-day route schedules and seasonal weather advice are shared upon enquiry by our Thamel team.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
