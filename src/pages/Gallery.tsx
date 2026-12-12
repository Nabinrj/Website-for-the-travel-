import ExhibitionGallery from '../components/ExhibitionGallery';

interface GalleryProps {
  onOpenLightbox: (index: number) => void;
}

export default function Gallery({ onOpenLightbox }: GalleryProps) {
  return (
    <main className="bg-canvas min-h-screen pt-6">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-2">
        <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-2">
          Visual Archive
        </p>
        <h1 className="font-display text-4xl sm:text-6xl text-ink">
          Himalayan Plates &amp; Horizons
        </h1>
      </div>
      <ExhibitionGallery onSelectPlate={onOpenLightbox} />
    </main>
  );
}
