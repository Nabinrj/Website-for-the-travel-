import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_PLATES } from '../data/siteData';

interface LightboxModalProps {
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export default function LightboxModal({
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % GALLERY_PLATES.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + GALLERY_PLATES.length) % GALLERY_PLATES.length);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, onClose, onNavigate]);

  if (activeIndex === null) return null;

  const plate = GALLERY_PLATES[activeIndex];
  const plateCode = `Plate 0${activeIndex + 1} / 0${GALLERY_PLATES.length}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${plate.title} — ${plateCode}`}
      className="fixed inset-0 z-50 bg-ink/95 text-canvas flex flex-col justify-between p-4 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="font-mono text-xs tracking-[0.22em] uppercase text-canvas/75 tabular-nums">
          {plateCode} · {plate.region}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close exhibition lightbox"
          className="w-11 h-11 rounded-full border border-white/20 flex items-center justify-center text-canvas hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
        <button
          type="button"
          onClick={() =>
            onNavigate((activeIndex - 1 + GALLERY_PLATES.length) % GALLERY_PLATES.length)
          }
          aria-label="Previous plate"
          className="hidden sm:flex w-12 h-12 rounded-full border border-white/20 items-center justify-center text-canvas hover:bg-white/10 transition-colors mr-4 shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <figure className="max-h-full max-w-5xl flex flex-col items-center">
          <img
            src={plate.image}
            alt={plate.imageAlt}
            referrerPolicy="no-referrer"
            className="max-h-[68vh] w-auto rounded-xl object-contain shadow-2xl"
          />
          <figcaption className="mt-4 text-center max-w-xl">
            <p className="font-display text-2xl sm:text-3xl text-canvas">
              {plate.title}
            </p>
            <p className="mt-1 text-sm text-canvas/75">{plate.caption}</p>
          </figcaption>
        </figure>

        <button
          type="button"
          onClick={() => onNavigate((activeIndex + 1) % GALLERY_PLATES.length)}
          aria-label="Next plate"
          className="hidden sm:flex w-12 h-12 rounded-full border border-white/20 items-center justify-center text-canvas hover:bg-white/10 transition-colors ml-4 shrink-0"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex sm:hidden items-center justify-center gap-4 pb-2">
        <button
          type="button"
          onClick={() =>
            onNavigate((activeIndex - 1 + GALLERY_PLATES.length) % GALLERY_PLATES.length)
          }
          aria-label="Previous plate"
          className="px-4 py-2 rounded-full border border-white/20 text-xs"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => onNavigate((activeIndex + 1) % GALLERY_PLATES.length)}
          aria-label="Next plate"
          className="px-4 py-2 rounded-full border border-white/20 text-xs"
        >
          Next
        </button>
      </div>
    </div>
  );
}
