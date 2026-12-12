import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldCheck } from 'lucide-react';
import {
  JOURNEY_METRICS,
  OPERATIONAL_CREDENTIALS,
  TRAVELLER_REVIEWS,
} from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

export default function JourneyStats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [counts, setCounts] = useState<number[]>(() =>
    JOURNEY_METRICS.map((m) => m.value)
  );

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) {
      setCounts(JOURNEY_METRICS.map((m) => m.value));
      return;
    }

    const state = JOURNEY_METRICS.map(() => ({ val: 0 }));

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          JOURNEY_METRICS.forEach((metric, index) => {
            gsap.to(state[index], {
              val: metric.value,
              duration: 1.4,
              ease: 'power2.out',
              onUpdate: () => {
                setCounts((prev) => {
                  const next = [...prev];
                  next[index] = Math.round(state[index].val);
                  return next;
                });
              },
            });
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      aria-label="Our Record and Kathmandu Operations Trust"
      ref={sectionRef}
      className="bg-canvas border-t border-divider-subtle py-20 sm:py-24 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        {/* Metrics Header */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-divider-subtle pb-5 mb-12 gap-3">
            <div>
              <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
                07 · Our Record &amp; Operational Trust
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-ink">
                Twenty-Six Years From Kathmandu
              </h2>
            </div>
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
              Thamel Desk · Direct Operations
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {JOURNEY_METRICS.map((metric, idx) => (
              <div
                key={metric.id}
                className="border-t border-divider-subtle pt-6 space-y-3"
              >
                <p className="font-display text-5xl sm:text-6xl text-ink tabular-nums leading-none">
                  {counts[idx]}
                  <span className="text-bronze">{metric.suffix}</span>
                </p>
                <p className="font-mono text-xs tracking-[0.22em] uppercase text-brand-green">
                  {metric.label}
                </p>
                <p className="text-sm text-body leading-relaxed">
                  {metric.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Kathmandu Operational Credentials */}
        <div className="rounded-2xl border border-divider-subtle bg-white/50 p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-divider-subtle">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-brand-green shrink-0" />
              <h3 className="font-display text-2xl sm:text-3xl text-ink">
                Why Travellers Book Direct With Our Thamel Desk
              </h3>
            </div>
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted">
              Nepal · Bhutan · Tibet
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {OPERATIONAL_CREDENTIALS.map((cred) => (
              <div key={cred.id} className="space-y-2">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-bronze">
                  {cred.label}
                </p>
                <h4 className="font-display text-2xl text-ink leading-tight">
                  {cred.title}
                </h4>
                <p className="text-sm text-body leading-relaxed">
                  {cred.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Traveller Notes */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-divider-subtle">
            <h3 className="font-display text-2xl sm:text-4xl text-ink">
              Notes From Recent Departures
            </h3>
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted">
              Treks · Aviation · Cross-Border
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {TRAVELLER_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="rounded-2xl border border-divider-subtle bg-canvas-secondary/35 p-6 flex flex-col justify-between gap-5"
              >
                <p className="font-display italic text-xl text-ink leading-relaxed">
                  “{review.quote}”
                </p>
                <footer className="pt-4 border-t border-divider-subtle space-y-1">
                  <p className="text-sm font-semibold text-ink">
                    {review.author} · <span className="font-normal text-body">{review.origin}</span>
                  </p>
                  <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-brand-green">
                    {review.journey} · {review.season}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
