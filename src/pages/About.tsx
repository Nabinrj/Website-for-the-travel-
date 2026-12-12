import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import EditorialImage from '../components/EditorialImage';
import { COMPANY_INFO, MEDIA } from '../data/siteData';

interface AboutProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function About({ onOpenEnquiry }: AboutProps) {
  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-16">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            About the Company
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink leading-[1.04] max-w-4xl">
            Twenty-six years of planning Himalayan journeys from Thamel, Kathmandu.
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-base sm:text-lg text-body-deep leading-relaxed">
              {COMPANY_INFO.editorialIntroCopy}
            </p>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Alongside our classic trekking and cultural departures across Nepal, Bhutan, and Tibet, our desk coordinates international and domestic flight ticketing, private car and coach rentals, and specialized mountain aviation through Nepal Heli Services.
            </p>

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenEnquiry()}
                className="px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors inline-flex items-center gap-2"
              >
                <span>Speak With Our Desk</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <Link
                to="/team"
                className="px-6 py-3 rounded-full border border-ink text-ink text-xs font-medium hover:bg-ink hover:text-canvas transition-colors"
              >
                Meet Our Operations Team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <EditorialImage
              src={MEDIA.manasluMustang}
              alt="Stone monastery village in the Nepal Himalayas"
              label="Galaxy World Travels"
              className="aspect-[4/3] w-full rounded-2xl shadow-lg"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
