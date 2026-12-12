import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

export default function EditorialIntro() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.intro-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="bg-canvas border-t border-divider-subtle py-20 sm:py-28 lg:py-36 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Index Bar */}
        <div className="intro-reveal flex items-center justify-between border-b border-divider-subtle pb-4 mb-12 sm:mb-16 font-mono text-[11px] tracking-[0.24em] uppercase text-muted">
          <span>01 · The Journey</span>
          <span>Beyond the Ordinary</span>
        </div>

        {/* Headline */}
        <h2 className="intro-reveal font-display text-[clamp(2.25rem,4.6vw,4.5rem)] leading-[1.03] tracking-[-0.02em] text-ink max-w-5xl mb-14 sm:mb-20">
          Some Places Aren’t Reached Quickly.
          <span className="block italic text-bronze mt-1">They’re Discovered Slowly.</span>
        </h2>

        {/* Two-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6 intro-reveal">
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green">
              The Art of Going Far
            </p>
            <p className="text-base sm:text-lg text-body-deep leading-[1.8] max-w-2xl">
              {COMPANY_INFO.editorialIntroCopy}
            </p>

            <div className="pt-6 border-t border-divider-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xs tracking-[0.22em] uppercase text-ink">
                  {COMPANY_INFO.shortBrand}
                </p>
                <p className="font-display italic text-lg text-bronze mt-0.5">
                  {COMPANY_INFO.divisionName}
                </p>
              </div>
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted">
                Kathmandu · Nepal
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6 lg:pl-8 space-y-10 intro-reveal">
            <blockquote className="font-display italic text-2xl sm:text-3xl leading-[1.32] text-ink border-t border-b border-divider-subtle py-7">
              “A mountain journey feels effortless only when every permit, trail stage, and morning flight window has been quietly settled long before you lace your boots.”
            </blockquote>

            <dl className="divide-y divide-divider-subtle border-b border-divider-subtle">
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <dt className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
                  Based in
                </dt>
                <dd className="text-sm sm:text-base font-medium text-ink">
                  Thamel, Kathmandu
                </dd>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <dt className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
                  Experience
                </dt>
                <dd className="text-sm sm:text-base font-medium text-ink tabular-nums">
                  26 Years
                </dd>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <dt className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
                  Services
                </dt>
                <dd className="text-sm sm:text-base font-medium text-ink sm:text-right">
                  Treks, Helicopter Tours, Flights, Car Rental
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
