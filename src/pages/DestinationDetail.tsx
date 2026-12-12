import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import CurrencySwitcher from '../components/CurrencySwitcher';
import EditorialImage from '../components/EditorialImage';
import { usePreferences } from '../context/PreferencesContext';
import { DESTINATIONS, PACKAGES } from '../data/siteData';

interface DestinationDetailProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function DestinationDetail({ onOpenEnquiry }: DestinationDetailProps) {
  const { slug } = useParams<{ slug: string }>();
  const { formatPerPerson } = usePreferences();
  const destination = DESTINATIONS.find((d) => d.slug === slug);

  if (!destination) {
    return (
      <main className="bg-canvas min-h-[70vh] py-24 px-5 flex items-center justify-center text-center">
        <div className="space-y-4">
          <h1 className="font-display text-4xl text-ink">Destination not found</h1>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Destinations</span>
          </Link>
        </div>
      </main>
    );
  }

  const countryPackages = PACKAGES.filter(
    (pkg) => pkg.destinationSlug === destination.slug
  );

  return (
    <main className="bg-canvas min-h-screen py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto space-y-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-muted hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Destinations</span>
          </Link>
          <CurrencySwitcher />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-brand-green">
              {destination.subtitle}
            </p>
            <h1 className="font-display text-5xl sm:text-6xl text-ink leading-none">
              {destination.name}
            </h1>
            <p className="text-base sm:text-lg text-body-deep leading-relaxed">
              {destination.tagline}
            </p>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              {destination.summary}
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono uppercase tracking-[0.16em] text-muted">
              {destination.regions.map((region, idx) => (
                <span key={region}>
                  {idx > 0 && <span className="mr-2">·</span>}
                  {region}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <EditorialImage
              src={destination.image}
              alt={destination.imageAlt}
              label={destination.name}
              objectPosition={destination.imagePosition}
              className="aspect-[16/10] w-full rounded-2xl shadow-xl"
            />
          </div>
        </div>

        <section className="pt-10 border-t border-divider-subtle space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl text-ink">
              Journeys in {destination.name}
            </h2>
            <button
              type="button"
              onClick={() => onOpenEnquiry(countryPackages[0]?.slug)}
              className="px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors self-start"
            >
              Plan a {destination.name} Trip
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {countryPackages.map((pkg) => (
              <article
                key={pkg.id}
                className="rounded-2xl border border-divider-subtle bg-white/40 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <EditorialImage
                    src={pkg.image}
                    alt={pkg.imageAlt}
                    label={pkg.title}
                    objectPosition={pkg.imagePosition}
                    className="aspect-[4/3] w-full"
                  />
                  <div className="p-6 space-y-2.5">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                      {pkg.region} · {pkg.activity}
                    </p>
                    <h3 className="font-display text-2xl text-ink">
                      <Link
                        to={`/tours/${pkg.slug}`}
                        className="hover:text-brand-green transition-colors"
                      >
                        {pkg.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-body">{pkg.summary}</p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-4 border-t border-divider-subtle flex items-center justify-between text-xs">
                  <span className="font-medium text-ink tabular-nums">
                    {pkg.durationDays} Days · {formatPerPerson(pkg.priceUsd)}
                  </span>
                  <Link
                    to={`/tours/${pkg.slug}`}
                    className="inline-flex items-center gap-1 text-brand-green font-medium"
                  >
                    <span>View</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
