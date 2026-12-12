import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JOURNEY_METRICS } from '../data/siteData';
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
      aria-label="Our Record"
      ref={sectionRef}
      className="bg-canvas border-t border-divider-subtle py-20 sm:py-28 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-divider-subtle pb-5 mb-12 sm:mb-16 gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              05 · Journey Metrics
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              Our Record
            </h2>
          </div>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            Thamel, Kathmandu Operations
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
    </section>
  );
}
