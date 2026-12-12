import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import EditorialImage from '../components/EditorialImage';
import { DESTINATIONS } from '../data/siteData';

export default function Destinations() {
  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <div className="border-b border-divider-subtle pb-8 mb-14">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Himalayan Destinations
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink">
            Nepal, Bhutan &amp; Tibet
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {DESTINATIONS.map((dest) => (
            <article
              key={dest.slug}
              className="group rounded-2xl border border-divider-subtle bg-white/40 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <Link to={`/destinations/${dest.slug}`} className="block">
                  <EditorialImage
                    src={dest.image}
                    alt={dest.imageAlt}
                    label={dest.name}
                    objectPosition={dest.imagePosition}
                    className="aspect-[4/3] w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-6 space-y-3">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-bronze">
                    {dest.subtitle}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl text-ink">
                    {dest.name}
                  </h2>
                  <p className="text-sm text-body leading-relaxed">
                    {dest.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-divider-subtle flex items-center justify-between">
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="inline-flex items-center gap-2 text-xs font-medium text-brand-green hover:text-ink transition-colors"
                >
                  <span>Explore {dest.name}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
