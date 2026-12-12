import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

const Hero3DCanvas = lazy(() => import('./Hero3DCanvas'));

gsap.registerPlugin(ScrollTrigger);

export default function HeroScrub() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const mountainsRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = isReducedMotionPreferred();
    let active = true;

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      });

    Promise.all([preloadImage(MEDIA.heroSky), preloadImage(MEDIA.heroMountains)]).then(() => {
      if (active) {
        ScrollTrigger.refresh();
      }
    });

    if (reduced || !sectionRef.current || !pinRef.current) {
      return () => {
        active = false;
      };
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      });

      if (skyRef.current) {
        tl.to(skyRef.current, { y: 90, ease: 'none' }, 0);
      }
      if (mountainsRef.current) {
        tl.to(mountainsRef.current, { y: -140, ease: 'none' }, 0);
      }
      if (copyRef.current) {
        tl.to(copyRef.current, { y: -50, opacity: 0.25, ease: 'none' }, 0);
      }
    }, sectionRef);

    return () => {
      active = false;
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[130vh] lg:h-[145vh] motion-reduce:h-screen bg-hero-bg overflow-x-clip"
      aria-label="Himalayan Hero"
    >
      <div ref={pinRef} className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Layer 1: Top Sky (z-10) */}
        <div
          ref={skyRef}
          className="absolute inset-x-0 -top-24 h-[90vh] z-10 pointer-events-none"
        >
          <img
            src={MEDIA.heroSky}
            alt="Moody twilight sky above the Himalayan horizon"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-85"
          />
        </div>

        {/* Layer 1.5: Interactive 3D Himalayan Topographic Wireframe & Summit Dust (z-15) */}
        <Suspense fallback={null}>
          <Hero3DCanvas sectionRef={sectionRef} />
        </Suspense>

        {/* Layer 2: Foreground Mountains (z-20) + 800px Skirt */}
        <div
          ref={mountainsRef}
          className="absolute inset-x-0 top-[24vh] sm:top-[20vh] z-20 pointer-events-none"
        >
          <div className="relative h-[68vh] sm:h-[74vh] w-full overflow-hidden">
            <img
              src={MEDIA.heroMountains}
              alt="Sunlit Himalayan mountain ridge rising above mist"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center brightness-95 contrast-105"
              style={{
                maskImage:
                  'linear-gradient(to bottom, transparent 0%, black 22%, black 88%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, black 22%, black 88%, transparent 100%)',
              }}
            />
          </div>
          <div className="h-[800px] w-full bg-hero-bg" />
        </div>

        {/* Top Nav Ambient Bar */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-32 z-25 bg-gradient-to-b from-[rgba(13,18,27,0.62)] via-[rgba(13,18,27,0.22)] to-transparent pointer-events-none"
        />

        {/* Dual Contrast Overlay Layer A: Vertical Gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-25 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 14, 22, 0.72) 0%, rgba(15, 21, 31, 0.58) 28%, rgba(20, 27, 39, 0.44) 52%, rgba(26, 34, 47, 0.35) 72%, rgba(41, 49, 63, 0.85) 100%)',
          }}
        />

        {/* Dual Contrast Overlay Layer B: Radial Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-25 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 50% 46%, rgba(10, 14, 22, 0.55) 0%, rgba(14, 19, 29, 0.28) 55%, transparent 85%)',
          }}
        />

        {/* Centered Hero Content Stack (z-30) */}
        <div
          ref={copyRef}
          className="absolute inset-x-0 top-[43%] sm:top-[44%] md:top-[45%] -translate-y-1/2 pt-2 sm:pt-4 flex flex-col items-center justify-center px-4 sm:px-6 md:px-8 text-center z-30"
        >
          {/* A. Top Eyebrow Badge */}
          <div className="hero-stagger inline-flex items-center px-3.5 py-1 sm:py-1.5 rounded-full bg-[#131a24]/55 backdrop-blur-md border border-[#EDE7DE]/15 drop-shadow-[0_2px_8px_rgba(10,14,22,0.8)] mb-3 sm:mb-4 md:mb-5 max-w-full">
            <span className="font-mono text-[10px] sm:text-[11px] md:text-[11.5px] font-medium uppercase tracking-[0.24em] md:tracking-[0.28em] text-[#EDE7DE]/85 leading-relaxed">
              GALAXY WORLD TRAVELS · NEPAL HELI SERVICES · HIMALAYAN JOURNEYS
            </span>
          </div>

          {/* B. Main Dominant Headline */}
          <h1 className="hero-stagger max-w-7xl mx-auto flex flex-col items-center text-center w-full font-['Cormorant_Garamond',Garamond,Georgia,serif] font-medium leading-[0.96] drop-shadow-[0_4px_28px_rgba(10,14,22,0.9)]">
            <div className="overflow-hidden py-1 sm:py-1.5 w-full text-center">
              <span className="inline-block sm:whitespace-nowrap text-[clamp(3.95rem,8.6vw,7.4rem)] tracking-[-0.025em] bg-gradient-to-b from-[#FFFDF9] via-[#F4EFE6] to-[#E2D5C3] bg-clip-text text-transparent">
                Explore the Himalayas
              </span>
            </div>
            <div className="overflow-hidden py-1 sm:py-1.5 w-full text-center">
              <span className="inline-block sm:whitespace-nowrap italic text-[clamp(3.72rem,8.15vw,7rem)] tracking-[-0.02em] bg-gradient-to-b from-[#F7EBD7] via-[#DFC6A2] to-[#BFA075] bg-clip-text text-transparent">
                From Above.
              </span>
            </div>
          </h1>

          {/* C. Supporting Description */}
          <p className="hero-stagger mt-4 sm:mt-5 md:mt-6 max-w-xl md:max-w-2xl px-3 text-center mx-auto font-sans text-[13.5px] sm:text-[14.5px] md:text-[15.5px] font-normal tracking-[0.025em] leading-[1.65] sm:leading-[1.75] text-[#EDE7DE]/90 drop-shadow-[0_2px_14px_rgba(10,14,22,0.8)]">
            <span className="sm:block">
              Treks, cultural journeys and helicopter flights across Nepal,
            </span>{' '}
            <span className="sm:block">
              planned by a Kathmandu team with 26 years of experience.
            </span>
          </p>

          {/* 2. Premium Liquid-Glass CTA Button */}
          <div className="hero-stagger mt-7 sm:mt-8 md:mt-9">
            <a
              href="#explore-destinations"
              className="group relative inline-flex items-center gap-3 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full overflow-hidden bg-[rgba(16,22,32,0.65)] hover:bg-[rgba(22,30,44,0.82)] backdrop-blur-xl border border-[rgba(237,231,222,0.22)] hover:border-[rgba(237,231,222,0.45)] shadow-[0_8px_32px_rgba(10,14,22,0.5),inset_0_1px_1px_rgba(255,255,255,0.18)] hover:shadow-[0_12px_40px_rgba(10,14,22,0.7),inset_0_1px_2px_rgba(255,255,255,0.28)] transition-all duration-500 ease-out -translate-y-0 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-1 focus:ring-[#EDE7DE]/40"
              style={{ WebkitBackdropFilter: 'blur(16px)' }}
            >
              {/* Light sweep reflection on hover */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)',
                }}
              />

              {/* Top specular highlight arc */}
              <div
                aria-hidden="true"
                className="absolute inset-x-3 top-0 h-[1px] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 50%, transparent 100%)',
                }}
              />

              {/* Button text in Cormorant Garamond medium */}
              <span className="font-['Cormorant_Garamond',Garamond,Georgia,serif] text-[15px] sm:text-[16px] md:text-[17px] font-medium tracking-[0.06em] text-[#EDE7DE] group-hover:text-[#FFFDF9] transition-colors select-none">
                Explore Journeys
              </span>

              {/* Minimalist SVG arrow glyph */}
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EDE7DE]/80 group-hover:text-[#FFFDF9] transform group-hover:translate-x-1 transition-all duration-300 ease-out flex-shrink-0"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Scroll Affordance */}
        <div className="absolute bottom-28 sm:bottom-32 inset-x-0 z-30 flex justify-center">
          <a
            href="#story"
            className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#EDE7DE]/75 hover:text-[#FFFDF9] transition-colors"
          >
            SCROLL TO EXPLORE
          </a>
        </div>
      </div>
    </section>
  );
}
