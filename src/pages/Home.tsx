import { lazy, Suspense } from 'react';
import HeroScrub from '../components/HeroScrub';
import TripFinder from '../components/TripFinder';
import ExploreDestinations from '../components/ExploreDestinations';
import PopularDestinations from '../components/PopularDestinations';
import ImageMorphSection from '../components/ImageMorphSection';
import HorizontalStory from '../components/HorizontalStory';
import ActivitiesList from '../components/ActivitiesList';
import JourneyStats from '../components/JourneyStats';
import RouteMap from '../components/RouteMap';
import ExhibitionGallery from '../components/ExhibitionGallery';
import FinalCinematicCTA from '../components/FinalCinematicCTA';

const HeliShowcase = lazy(() => import('../components/HeliShowcase'));

interface HomeProps {
  onOpenEnquiry: (packageSlug?: string) => void;
  onOpenLightbox: (index: number) => void;
}

export default function Home({ onOpenEnquiry, onOpenLightbox }: HomeProps) {
  return (
    <>
      <HeroScrub />
      <TripFinder />
      <ExploreDestinations />
      <PopularDestinations onOpenEnquiry={onOpenEnquiry} />
      <ImageMorphSection />
      <HorizontalStory onOpenEnquiry={onOpenEnquiry} />
      <ActivitiesList />
      <Suspense
        fallback={
          <section
            id="helicopter"
            className="bg-aviation-navy text-canvas py-24 px-5 sm:px-8 lg:px-12"
          >
            <div className="max-w-[1440px] mx-auto h-[420px] rounded-2xl border border-white/10 flex items-center justify-center font-mono text-xs tracking-[0.2em] uppercase text-canvas/60">
              Loading Helicopter Showcase…
            </div>
          </section>
        }
      >
        <HeliShowcase onOpenEnquiry={onOpenEnquiry} />
      </Suspense>
      <JourneyStats />
      <RouteMap onOpenEnquiry={onOpenEnquiry} />
      <ExhibitionGallery onSelectPlate={onOpenLightbox} />
      <FinalCinematicCTA onOpenEnquiry={onOpenEnquiry} />
    </>
  );
}
