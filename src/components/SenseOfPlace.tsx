import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EditorialImage from './EditorialImage';
import { SENSE_OF_PLACE } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

export default function SenseOfPlace() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.tactile-media-card');
      cards.forEach((card) => {
        gsap.from(card, {
          clipPath: 'inset(10% 0% 10% 0% round 16px)',
          opacity: 0.35,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="tactile"
      ref={sectionRef}
      className="bg-canvas-secondary/45 border-t border-divider-subtle py-20 sm:py-28 lg:py-36 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-divider-subtle pb-5 mb-14 sm:mb-20 gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              03 · Sense of Place
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              Tactile Journeys
            </h2>
          </div>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            Landscape · Culture · Wildlife · Water
          </p>
        </div>

        <div className="space-y-20 sm:space-y-28">
          {SENSE_OF_PLACE.map((item, idx) => {
            const isEven = idx % 2 === 1;
            return (
              <div
                key={item.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
              >
                <div
                  className={`lg:col-span-7 ${
                    isEven ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="tactile-media-card overflow-hidden rounded-2xl">
                    <EditorialImage
                      src={item.image}
                      alt={item.imageAlt}
                      label={item.title}
                      objectPosition={item.imagePosition}
                      className="aspect-[16/10] w-full"
                      imgClassName="transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div
                  className={`lg:col-span-5 space-y-5 ${
                    isEven ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'
                  }`}
                >
                  <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-muted">
                    <span className="text-bronze">{item.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.mappedActivities}</span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl text-ink">
                    {item.title}
                  </h3>

                  <p className="text-sm sm:text-base text-body leading-relaxed">
                    {item.description}
                  </p>

                  <div className="pt-4 border-t border-divider-subtle">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-brand-green mb-1.5">
                      Sensory Note
                    </p>
                    <p className="font-display italic text-xl text-ink leading-snug">
                      {item.sensoryNote}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
