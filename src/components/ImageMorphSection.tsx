import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

export default function ImageMorphSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageTwoRef = useRef<HTMLDivElement>(null);
  const stageThreeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current || !frameRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=150%',
          scrub: 0.75,
          pin: true,
          anticipatePin: 1,
        },
      });

      tl.fromTo(
        frameRef.current,
        {
          width: '68vw',
          height: '58vh',
          borderRadius: '24px',
        },
        {
          width: '100vw',
          height: '100vh',
          borderRadius: '0px',
          ease: 'power2.inOut',
        },
        0
      );

      if (stageTwoRef.current) {
        tl.fromTo(stageTwoRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0 }, 0.28);
      }

      if (stageThreeRef.current) {
        tl.fromTo(stageThreeRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, 0.58);
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="The Horizon Threshold"
      className="relative h-screen w-full bg-canvas overflow-hidden flex items-center justify-center"
    >
      <div
        ref={frameRef}
        className="relative w-full h-full lg:w-[74vw] lg:h-[64vh] lg:rounded-3xl overflow-hidden shadow-2xl"
      >
        <img
          src={MEDIA.expandHorizon}
          alt="Sweeping panoramic Himalayan glacial valley catching golden dawn light"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/35"
        />

        {/* Initial Badge */}
        <div className="absolute top-6 left-6 sm:top-10 sm:left-10 z-10">
          <span className="font-mono text-[11px] tracking-[0.24em] uppercase text-canvas/90 bg-ink/55 backdrop-blur-md px-4 py-2 rounded-full border border-white/15">
            Scene 02 · The Horizon Threshold
          </span>
        </div>

        {/* Staged Editorial Typography */}
        <div className="absolute inset-x-0 bottom-8 sm:bottom-14 px-6 sm:px-12 z-10 max-w-4xl">
          <div ref={stageTwoRef}>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-canvas leading-[1.05]">
              Where valleys narrow into sky.
            </h2>
          </div>
          <div ref={stageThreeRef}>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-canvas/85 max-w-xl leading-relaxed">
              Continue scrolling to explore the four journey chapters.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
