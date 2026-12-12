import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Expand } from 'lucide-react';
import EditorialImage from './EditorialImage';
import { GALLERY_PLATES } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

interface ExhibitionGalleryProps {
  onSelectPlate: (index: number) => void;
}

export default function ExhibitionGallery({ onSelectPlate }: ExhibitionGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const plates = gsap.utils.toArray<HTMLElement>('.gallery-plate-card');
      plates.forEach((plate) => {
        const speed = Number(plate.dataset.speed || 1);
        const yOffset = (1 - speed) * 65;

        gsap.to(plate, {
          y: yOffset,
          ease: 'none',
          scrollTrigger: {
            trigger: plate,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="bg-canvas border-t border-divider-subtle py-20 sm:py-28 lg:py-36 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-divider-subtle pb-5 mb-14 sm:mb-20 gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              07 · Photography Exhibition
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              The Choreography of Light
            </h2>
          </div>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            Six Plates · Click Any Frame to Inspect
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
          {GALLERY_PLATES.map((plate, index) => (
            <button
              key={plate.id}
              type="button"
              data-speed={plate.speed}
              onClick={() => onSelectPlate(index)}
              className={`gallery-plate-card group text-left w-full focus-visible:rounded-2xl ${
                index % 3 === 1 ? 'lg:mt-12' : ''
              }`}
            >
              <div className="relative overflow-hidden rounded-2xl border border-divider-subtle">
                <EditorialImage
                  src={plate.image}
                  alt={plate.imageAlt}
                  label={plate.title}
                  className={`${plate.aspectClass} w-full`}
                  imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-ink/70 text-canvas flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-4 h-4" />
                </div>
              </div>

              <div className="pt-4 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                  <span>{plate.plateNumber}</span>
                  <span>{plate.region}</span>
                </div>
                <h3 className="font-display text-2xl text-ink group-hover:text-brand-green transition-colors">
                  {plate.title}
                </h3>
                <p className="text-xs sm:text-sm text-body leading-relaxed">
                  {plate.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
