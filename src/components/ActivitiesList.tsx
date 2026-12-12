import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import EditorialImage from './EditorialImage';
import { ACTIVITIES, SENSE_OF_PLACE } from '../data/siteData';

export default function ActivitiesList() {
  const [activeId, setActiveId] = useState<string>(ACTIVITIES[0].id);
  const [openMobileId, setOpenMobileId] = useState<string | null>(ACTIVITIES[0].id);

  const activeIndex = Math.max(
    0,
    ACTIVITIES.findIndex((item) => item.id === activeId)
  );
  const activeActivity = ACTIVITIES[activeIndex] ?? ACTIVITIES[0];
  const activeSense = SENSE_OF_PLACE[activeIndex] ?? SENSE_OF_PLACE[0];

  return (
    <section
      id="activities"
      className="bg-canvas border-t border-divider-subtle py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-divider-subtle pb-5 mb-12 sm:mb-16 gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
              05 · Experiences &amp; Sense of Place
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-ink">
              What You Can Do
            </h2>
          </div>
          <Link
            to="/tours"
            className="font-mono text-xs tracking-[0.2em] uppercase text-brand-green hover:text-ink transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Browse All Activities</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Desktop Interactive Hover List + Preview */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 divide-y divide-divider-subtle border-b border-divider-subtle">
            {ACTIVITIES.map((activity, idx) => {
              const isSelected = activity.id === activeId;
              return (
                <div
                  key={activity.id}
                  onMouseEnter={() => setActiveId(activity.id)}
                  onFocus={() => setActiveId(activity.id)}
                  className="py-6 transition-colors"
                >
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-baseline gap-5">
                      <span className="font-mono text-xs text-muted tabular-nums">
                        0{idx + 1}
                      </span>
                      <div>
                        <Link
                          to={`/tours?activity=${encodeURIComponent(activity.slug)}`}
                          onMouseEnter={() => setActiveId(activity.id)}
                          className={`font-display text-3xl xl:text-4xl transition-colors ${
                            isSelected ? 'text-ink' : 'text-muted hover:text-ink'
                          }`}
                        >
                          {activity.name}
                        </Link>
                        <p className="mt-1.5 text-sm text-body max-w-lg">
                          {activity.summary}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/tours?activity=${encodeURIComponent(activity.slug)}`}
                      className={`px-4 py-2 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'border-ink bg-ink text-canvas'
                          : 'border-divider-subtle text-ink hover:border-ink'
                      }`}
                    >
                      <span>Explore</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 sticky top-28">
            <div className="rounded-2xl overflow-hidden border border-divider-subtle bg-white/50 p-3">
              <EditorialImage
                src={activeActivity.image}
                alt={activeActivity.imageAlt}
                label={activeActivity.name}
                objectPosition={activeActivity.imagePosition}
                className="aspect-[4/3] w-full rounded-xl"
              />
              <div className="p-4 space-y-3">
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-bronze">
                  {activeActivity.name} · {activeSense.title}
                </p>
                <p className="text-sm text-body leading-relaxed">
                  {activeActivity.detail}
                </p>
                <div className="pt-3 border-t border-divider-subtle">
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-brand-green mb-1">
                    Sensory Note
                  </p>
                  <p className="font-display italic text-lg text-ink leading-snug">
                    {activeSense.sensoryNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Accordion */}
        <div className="lg:hidden divide-y divide-divider-subtle border-b border-divider-subtle">
          {ACTIVITIES.map((activity, idx) => {
            const isOpen = openMobileId === activity.id;
            const sense = SENSE_OF_PLACE[idx] ?? SENSE_OF_PLACE[0];
            return (
              <div key={activity.id} className="py-4">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMobileId(isOpen ? null : activity.id)
                  }
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-2 text-left"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-2xl sm:text-3xl text-ink">
                      {activity.name}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-muted transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-ink' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="pt-3 pb-4 space-y-4">
                    <EditorialImage
                      src={activity.image}
                      alt={activity.imageAlt}
                      label={activity.name}
                      objectPosition={activity.imagePosition}
                      className="aspect-[16/10] w-full rounded-xl"
                    />
                    <p className="text-sm text-body leading-relaxed">
                      {activity.detail}
                    </p>
                    <p className="font-display italic text-lg text-ink leading-snug border-t border-divider-subtle pt-3">
                      {sense.sensoryNote}
                    </p>
                    <Link
                      to={`/tours?activity=${encodeURIComponent(activity.slug)}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ink text-canvas text-xs font-medium"
                    >
                      <span>View {activity.name} Packages</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
