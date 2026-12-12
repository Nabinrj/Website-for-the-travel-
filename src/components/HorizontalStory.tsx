import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import EditorialImage from './EditorialImage';
import { JOURNEY_CHAPTERS } from '../data/siteData';
import { formatPrice, isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalStoryProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function HorizontalStory({ onOpenEnquiry }: HorizontalStoryProps) {
  const containerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isReducedMotionPreferred() || !containerRef.current || !trackRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const panels = gsap.utils.toArray<HTMLElement>('.story-chapter-panel');
      if (!panels.length || !trackRef.current) return;

      gsap.to(trackRef.current, {
        xPercent: -100 * (panels.length - 1) / panels.length,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          end: () => `+=${window.innerWidth * (panels.length - 1) * 0.9}`,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="chapters"
      ref={containerRef}
      className="relative bg-canvas border-t border-divider-subtle overflow-hidden"
    >
      {/* Header Strip */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-20 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-divider-subtle">
        <div>
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
            02 · Flagship Chapters
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-ink leading-none">
            Four Signature Journeys
          </h2>
        </div>
        <Link
          to="/tours"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] uppercase text-brand-green hover:text-ink transition-colors whitespace-nowrap"
        >
          <span>View All Packages</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Track: 400vw horizontal on desktop, stacked on mobile/tablet */}
      <div
        ref={trackRef}
        className="flex flex-col lg:flex-row lg:w-[400vw] divide-y lg:divide-y-0 lg:divide-x divide-divider-subtle"
      >
        {JOURNEY_CHAPTERS.map((chapter) => (
          <article
            key={chapter.id}
            className="story-chapter-panel w-full lg:w-screen shrink-0 px-5 sm:px-8 lg:px-12 py-12 lg:py-16"
          >
            <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Photo */}
              <div className="lg:col-span-7">
                <EditorialImage
                  src={chapter.image}
                  alt={chapter.imageAlt}
                  label={chapter.title}
                  className="aspect-[4/3] w-full rounded-2xl shadow-lg"
                />
              </div>

              {/* Editorial Copy */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-muted">
                  <span className="text-bronze">Chapter {chapter.chapterNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>Region {chapter.region}</span>
                </div>

                <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl text-ink leading-[1.06]">
                  {chapter.title}
                </h3>

                <blockquote className="font-display italic text-xl sm:text-2xl text-body-deep leading-snug">
                  {chapter.pullQuote}
                </blockquote>

                <p className="text-sm sm:text-base text-body leading-relaxed">
                  {chapter.summary}
                </p>

                <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-divider-subtle">
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                      Duration
                    </dt>
                    <dd className="text-base font-medium text-ink mt-1 tabular-nums">
                      {chapter.durationLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                      Tariff
                    </dt>
                    <dd className="text-base font-medium text-ink mt-1 tabular-nums">
                      {formatPrice(chapter.priceUsd)}
                    </dd>
                  </div>
                </dl>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/tours/${chapter.packageSlug}`}
                    className="px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>Inspect Journey</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onOpenEnquiry(chapter.packageSlug)}
                    className="px-5 py-2.5 rounded-full border border-ink text-ink text-xs font-medium hover:bg-ink hover:text-canvas transition-colors whitespace-nowrap"
                  >
                    Enquire Now
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
