import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import EditorialImage from './EditorialImage';
import SpatialCard from './SpatialCard';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { JOURNEY_CHAPTERS } from '../data/siteData';
import { isReducedMotionPreferred } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalStoryProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function HorizontalStory({ onOpenEnquiry }: HorizontalStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const { isInCart, addToCart, openCart } = useCart();
  const { formatPerPerson } = usePreferences();

  const totalChapters = JOURNEY_CHAPTERS.length;

  useEffect(() => {
    if (isReducedMotionPreferred() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // Smooth compact vertical-rotation reveal as section passes through viewport
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 55%',
        end: 'bottom 45%',
        onUpdate: (self) => {
          if (userInteracted) return;
          const idx = Math.min(
            totalChapters - 1,
            Math.max(0, Math.floor(self.progress * totalChapters))
          );
          setActiveIndex(idx);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [totalChapters, userInteracted]);

  const selectChapter = (idx: number) => {
    setUserInteracted(true);
    setActiveIndex((idx + totalChapters) % totalChapters);
  };

  return (
    <section
      id="chapters"
      ref={sectionRef}
      className="relative bg-canvas border-t border-divider-subtle py-14 sm:py-16 px-5 sm:px-8 lg:px-12 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Compact Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-10 border-b border-divider-subtle">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              04 · Flagship Chapters
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink leading-none">
              Four Signature Journeys
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectChapter(activeIndex - 1)}
                aria-label="Rotate to previous journey"
                className="w-9 h-9 rounded-full border border-divider-subtle bg-white/60 hover:border-ink text-ink flex items-center justify-center transition-colors"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => selectChapter(activeIndex + 1)}
                aria-label="Rotate to next journey"
                className="w-9 h-9 rounded-full border border-divider-subtle bg-white/60 hover:border-ink text-ink flex items-center justify-center transition-colors"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            <Link
              to="/tours"
              className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] uppercase text-brand-green hover:text-ink transition-colors whitespace-nowrap"
            >
              <span>View All Packages</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Desktop: Compact Vertical 3D Rotation Wheel + Selector Rail */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Vertical Selector Rail (4 Chapters) */}
          <div className="lg:col-span-4 space-y-2.5">
            {JOURNEY_CHAPTERS.map((chapter, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => selectChapter(idx)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 ${
                    isSelected
                      ? 'border-brand-green bg-white shadow-[0_14px_34px_rgba(27,127,75,0.12)] translate-x-1.5'
                      : 'border-divider-subtle bg-white/40 opacity-75 hover:opacity-100 hover:bg-white/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1 tabular-nums">
                    <span className={isSelected ? 'text-brand-green font-semibold' : ''}>
                      Chapter {chapter.chapterNumber} · {chapter.region}
                    </span>
                    <span>{chapter.durationLabel}</span>
                  </div>
                  <p className="font-display text-2xl text-ink leading-tight">
                    {chapter.title}
                  </p>
                  <p className="text-xs text-body mt-1 tabular-nums">
                    {formatPerPerson(chapter.priceUsd)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Stage: Vertical 3D RotateX Carousel */}
          <div
            className="lg:col-span-8 relative h-[490px]"
            style={{ perspective: '1500px' }}
          >
            <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              {JOURNEY_CHAPTERS.map((chapter, idx) => {
                // Circular shortest offset for smooth 4-slot vertical cylinder rotation
                let offset = idx - activeIndex;
                if (offset > totalChapters / 2) offset -= totalChapters;
                if (offset < -totalChapters / 2) offset += totalChapters;

                const isFront = offset === 0;
                const inCart = isInCart(chapter.packageSlug);

                const translateY = offset * 34;
                const translateZ = -Math.abs(offset) * 190;
                const rotateX = -offset * 24;
                const scale = Math.max(0.78, 1 - Math.abs(offset) * 0.11);
                const opacity = isFront ? 1 : Math.abs(offset) === 1 ? 0.34 : 0.08;
                const zIndex = 30 - Math.abs(offset) * 10;

                return (
                  <div
                    key={chapter.id}
                    aria-hidden={!isFront}
                    onClick={() => !isFront && selectChapter(idx)}
                    className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-[420px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isFront ? 'cursor-default' : 'cursor-pointer'
                    }`}
                    style={{
                      transform: `translate3d(0, ${translateY}%, ${translateZ}px) rotateX(${rotateX}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <SpatialCard maxTilt={isFront ? 3.5 : 0} className="h-full">
                      <article className="h-full rounded-3xl border border-divider-subtle bg-canvas shadow-[0_26px_65px_rgba(23,25,24,0.14)] p-6 xl:p-8 grid grid-cols-12 gap-7 items-center">
                        <div className="col-span-6 h-full max-h-[350px]">
                          <EditorialImage
                            src={chapter.image}
                            alt={chapter.imageAlt}
                            label={chapter.title}
                            className="h-full w-full rounded-2xl shadow-md"
                          />
                        </div>

                        <div className="col-span-6 space-y-4">
                          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
                            <span className="text-bronze font-medium">
                              Chapter {chapter.chapterNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{chapter.region}</span>
                          </div>

                          <h3 className="font-display text-3xl xl:text-4xl text-ink leading-[1.06]">
                            {chapter.title}
                          </h3>

                          <blockquote className="font-display italic text-lg xl:text-xl text-body-deep leading-snug">
                            {chapter.pullQuote}
                          </blockquote>

                          <p className="text-xs xl:text-sm text-body leading-relaxed line-clamp-3">
                            {chapter.summary}
                          </p>

                          <div className="pt-2 border-t border-divider-subtle flex items-center justify-between gap-4 text-xs tabular-nums">
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted block">
                                Duration
                              </span>
                              <span className="font-semibold text-ink text-sm">
                                {chapter.durationLabel}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted block">
                                Tariff
                              </span>
                              <span className="font-semibold text-ink text-sm">
                                {formatPerPerson(chapter.priceUsd)}
                              </span>
                            </div>
                          </div>

                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                inCart ? openCart() : addToCart(chapter.packageSlug, 2);
                              }}
                              className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                                inCart
                                  ? 'bg-brand-green text-white hover:bg-ink'
                                  : 'bg-ink text-canvas hover:bg-brand-green'
                              }`}
                            >
                              {inCart ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>In Trip Cart</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  <span>Add to Cart</span>
                                </>
                              )}
                            </button>

                            <Link
                              to={`/tours/${chapter.packageSlug}`}
                              onClick={(e) => e.stopPropagation()}
                              className="px-3.5 py-2 rounded-full border border-ink text-ink text-xs font-medium hover:bg-ink hover:text-canvas transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <span>Inspect</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenEnquiry(chapter.packageSlug);
                              }}
                              className="px-3.5 py-2 rounded-full border border-divider-subtle text-body hover:text-ink hover:border-ink text-xs font-medium transition-colors whitespace-nowrap"
                            >
                              Enquire
                            </button>
                          </div>
                        </div>
                      </article>
                    </SpatialCard>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Compact Stack */}
        <div className="lg:hidden space-y-6">
          {JOURNEY_CHAPTERS.map((chapter) => {
            const inCart = isInCart(chapter.packageSlug);
            return (
              <SpatialCard key={chapter.id}>
                <article className="rounded-2xl border border-divider-subtle bg-white/50 p-5 sm:p-6 space-y-4 shadow-[0_14px_38px_rgba(23,25,24,0.06)]">
                  <EditorialImage
                    src={chapter.image}
                    alt={chapter.imageAlt}
                    label={chapter.title}
                    className="aspect-[16/10] w-full rounded-xl"
                  />

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-muted">
                      <span className="text-bronze">Chapter {chapter.chapterNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.region}</span>
                    </div>

                    <h3 className="font-display text-3xl text-ink leading-[1.06]">
                      {chapter.title}
                    </h3>

                    <p className="text-sm text-body leading-relaxed">
                      {chapter.summary}
                    </p>

                    <div className="pt-3 border-t border-divider-subtle flex items-center justify-between gap-4 text-xs tabular-nums">
                      <span className="font-medium text-ink">{chapter.durationLabel}</span>
                      <span className="font-semibold text-ink">{formatPerPerson(chapter.priceUsd)}</span>
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          inCart ? openCart() : addToCart(chapter.packageSlug, 2)
                        }
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                          inCart
                            ? 'bg-brand-green text-white'
                            : 'bg-ink text-canvas'
                        }`}
                      >
                        {inCart ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>In Trip Cart</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <Link
                        to={`/tours/${chapter.packageSlug}`}
                        className="px-4 py-2 rounded-full border border-ink text-ink text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onOpenEnquiry(chapter.packageSlug)}
                        className="px-4 py-2 rounded-full border border-divider-subtle text-body text-xs font-medium whitespace-nowrap"
                      >
                        Enquire
                      </button>
                    </div>
                  </div>
                </article>
              </SpatialCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
