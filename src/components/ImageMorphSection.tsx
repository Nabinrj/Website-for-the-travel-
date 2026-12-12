import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

export default function ImageMorphSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const stageTwoRef = useRef<HTMLDivElement>(null);
  const stageThreeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current || !frameRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isMobile: '(max-width: 1023px)',
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const startWidth = isDesktop ? '68vw' : '88vw';
        const startHeight = isDesktop ? '58vh' : '62vh';

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          frameRef.current,
          {
            width: startWidth,
            height: startHeight,
            borderRadius: '24px',
          },
          {
            width: '100vw',
            height: '100vh',
            borderRadius: '0px',
            duration: 0.68,
            ease: 'power2.inOut',
          },
          0
        );

        if (imageRef.current) {
          tl.fromTo(
            imageRef.current,
            { scale: 1.08 },
            { scale: 1, duration: 0.72, ease: 'power2.out' },
            0
          );
        }

        if (stageTwoRef.current) {
          tl.fromTo(
            stageTwoRef.current,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
            0.16
          );
        }

        if (stageThreeRef.current) {
          tl.fromTo(
            stageThreeRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' },
            0.36
          );
        }

        // Hold full-bleed 100vw x 100vh frame briefly before releasing to next chapter
        tl.to({}, { duration: 0.32 }, 0.68);
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div id="story" className="bg-canvas border-t border-divider-subtle">
      {/* Compact Editorial Lead-In */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-22 pb-10 sm:pb-14">
        <div className="flex items-center justify-between border-b border-divider-subtle pb-4 mb-8 font-mono text-[11px] tracking-[0.24em] uppercase text-muted">
          <span>03 · The Horizon Threshold</span>
          <span>Thamel, Kathmandu · 26 Years</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <h2 className="lg:col-span-7 font-display text-[clamp(2.1rem,4.2vw,4rem)] leading-[1.03] tracking-[-0.02em] text-ink">
            Some Places Aren’t Reached Quickly.
            <span className="block italic text-bronze mt-1">They’re Discovered Slowly.</span>
          </h2>
          <p className="lg:col-span-5 text-sm sm:text-base text-body-deep leading-relaxed">
            From our desk in Thamel, Kathmandu, every permit, trail stage, and morning helicopter window is settled long before you step onto the ridge.
          </p>
        </div>
      </div>

      {/* Expanding Valley Reveal */}
      <section
        ref={sectionRef}
        aria-label="The Horizon Threshold"
        className="relative h-[210vh] motion-reduce:h-screen w-full bg-canvas overflow-x-clip"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
          <div
            ref={frameRef}
            className="relative w-[88vw] h-[62vh] lg:w-[68vw] lg:h-[58vh] rounded-3xl overflow-hidden shadow-2xl"
          >
            <img
              ref={imageRef}
              src={MEDIA.expandHorizon}
              alt="Sweeping panoramic Himalayan glacial valley catching golden dawn light"
              referrerPolicy="no-referrer"
              onLoad={() => ScrollTrigger.refresh()}
              className="w-full h-full object-cover object-center will-change-transform"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/35"
            />

            {/* Initial Badge */}
            <div className="absolute top-6 left-6 sm:top-10 sm:left-10 z-10">
              <span className="font-mono text-[11px] tracking-[0.24em] uppercase text-canvas/90 bg-ink/55 backdrop-blur-md px-4 py-2 rounded-full border border-white/15">
                03 · The Horizon Threshold
              </span>
            </div>

            {/* Staged Editorial Typography */}
            <div className="absolute inset-x-0 bottom-8 sm:bottom-14 px-6 sm:px-12 z-10 max-w-4xl">
              <div ref={stageTwoRef}>
                <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl text-canvas leading-[1.05]">
                  Where valleys narrow into sky.
                </h3>
              </div>
              <div ref={stageThreeRef}>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-canvas/85 max-w-xl leading-relaxed">
                  Continue scrolling to explore the four signature chapters.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
