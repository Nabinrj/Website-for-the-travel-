import { ArrowUpRight } from 'lucide-react';
import { COMPANY_INFO, MEDIA } from '../data/siteData';

interface FinalCinematicCTAProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function FinalCinematicCTA({ onOpenEnquiry }: FinalCinematicCTAProps) {
  return (
    <section
      aria-label="Plan Your Journey Epilogue"
      className="group relative min-h-[76vh] flex items-center justify-center overflow-hidden bg-ink text-canvas px-5 sm:px-8 lg:px-12 py-24"
    >
      <img
        src={MEDIA.heroSky}
        alt="Dark Himalayan twilight sky above distant ridges"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-70 transition-transform duration-1000 group-hover:scale-[1.04]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-hero-bg/75"
      />

      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-7">
        <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-canvas/75">
          Epilogue · Galaxy World Travels
        </p>

        <h2 className="font-display text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[1.04] text-canvas">
          Some journeys are{' '}
          <span className="italic text-bronze">measured in moments.</span>
        </h2>

        <p className="text-base sm:text-lg text-canvas/85 max-w-xl mx-auto leading-relaxed">
          Tell us where you want to go. We reply with a route, dates and a price.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onOpenEnquiry()}
            className="liquid-glass-btn px-9 py-4 rounded-full text-sm sm:text-base font-medium text-canvas inline-flex items-center gap-2.5 transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap"
          >
            <span>Plan Your Trip</span>
            <ArrowUpRight className="w-4 h-4 text-bronze" />
          </button>

          <a
            href={COMPANY_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-4 rounded-full border border-white/25 text-xs sm:text-sm font-medium text-canvas hover:border-brand-green-light hover:text-brand-green-light transition-colors whitespace-nowrap tabular-nums"
          >
            WhatsApp {COMPANY_INFO.whatsappDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
