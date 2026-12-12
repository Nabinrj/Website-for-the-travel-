export type CountrySlug = 'nepal' | 'bhutan' | 'tibet';

export type ActivitySlug =
  | 'trekking'
  | 'helicopter-tours'
  | 'peak-climbing'
  | 'wildlife-safari'
  | 'rafting-bungee';

export type PackageCategory =
  | 'Himalayan Treks'
  | 'Helicopter Tours'
  | 'Peak Expeditions'
  | 'Wildlife & Nature'
  | 'Adventure & Culture';

export interface ItineraryDay {
  day: string;
  title: string;
  elevationM?: number;
  detail: string;
}

export interface ElevationPoint {
  stage: string;
  meters: number;
}

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  destination: 'Nepal' | 'Bhutan' | 'Tibet';
  destinationSlug: CountrySlug;
  region: string;
  activity: string;
  activitySlug: ActivitySlug;
  category: PackageCategory;
  durationDays: number;
  maxElevationM: number;
  bestSeasons: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging' | 'Aerial · All Ages';
  priceUsd: number; // 0 renders as "Price on request"
  summary: string;
  description: string;
  highlights: string[];
  includes: string[];
  itinerary: ItineraryDay[];
  elevationProfile: ElevationPoint[];
  image: string;
  imageAlt: string;
  imagePosition?: string;
  featured?: boolean;
}

export interface DestinationItem {
  slug: CountrySlug;
  name: 'Nepal' | 'Bhutan' | 'Tibet';
  subtitle: string;
  tagline: string;
  summary: string;
  regions: string[];
  image: string;
  imageAlt: string;
  imagePosition?: string;
}

export interface ActivityItem {
  id: string;
  slug: ActivitySlug;
  name: string;
  shortLabel: string;
  summary: string;
  detail: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
}

export interface JourneyChapter {
  id: string;
  chapterNumber: string;
  packageSlug: string;
  title: string;
  region: string;
  durationLabel: string;
  priceUsd: number;
  pullQuote: string;
  summary: string;
  image: string;
  imageAlt: string;
}

export interface SenseOfPlaceItem {
  id: string;
  index: string;
  title: string;
  mappedActivities: string;
  sensoryNote: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
}

export interface GalleryItem {
  id: string;
  plateNumber: string;
  title: string;
  region: string;
  caption: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  speed: number;
  aspectClass: string;
}

export interface RouteWaypoint {
  id: string;
  code: string;
  name: string;
  regionLabel: string;
  coordinates: string;
  mode: 'all' | 'trek' | 'heli';
  x: number;
  y: number;
  summary: string;
  packageSlugs: string[];
}

export interface JourneyMetric {
  id: string;
  value: number;
  suffix: string;
  label: string;
  description: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  publishedLabel: string;
  readTime: string;
  excerpt: string;
  paragraphs: string[];
  image: string;
  imageAlt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'Planning' | 'Helicopter' | 'Booking';
}

export interface OperationalCredential {
  id: string;
  label: string;
  title: string;
  detail: string;
}

export interface TravellerReview {
  id: string;
  author: string;
  origin: string;
  journey: string;
  season: string;
  quote: string;
}

