import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  Search,
  X,
  ArrowUpRight,
  PhoneCall,
  MessageCircle,
  Compass,
  Briefcase,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { ACTIVITIES, COMPANY_INFO, DESTINATIONS } from '../data/siteData';
import type { PackageCategory } from '../types';

interface NavbarProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

const PACKAGE_CATEGORIES: PackageCategory[] = [
  'Himalayan Treks',
  'Helicopter Tours',
  'Peak Expeditions',
  'Wildlife & Nature',
  'Adventure & Culture',
];

type DropdownKey = 'destinations' | 'packages' | 'activities' | 'company' | null;

export default function Navbar({ onOpenEnquiry }: NavbarProps) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<DropdownKey>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/tours?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/tours');
    }
  };

  const closeAll = () => {
    setActiveDropdown(null);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top Utility Bar with Client Action Buttons */}
      <div className="bg-brand-green text-white border-b border-white/15 relative z-50">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 py-1.5 flex items-center justify-between gap-3 text-xs font-sans">
          <div className="flex items-center gap-3 min-w-0">
            <p className="truncate font-medium tracking-wide text-[11px] sm:text-xs">
              Travel &amp; Tour Company In Nepal
            </p>
            <span className="hidden lg:inline text-white/40" aria-hidden="true">
              |
            </span>
            <span className="hidden lg:inline text-[11px] text-white/85 whitespace-nowrap">
              Thamel, Kathmandu · 26 Years
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/tours?activity=helicopter-tours"
              onClick={closeAll}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 text-[11px] font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-3 h-3" />
              <span>Heli Tours</span>
            </Link>

            <Link
              to="/contact"
              onClick={closeAll}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 text-[11px] font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <PhoneCall className="w-3 h-3" />
              <span>24/7 Support</span>
            </Link>

            <a
              href={COMPANY_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-brand-green-light text-ink hover:bg-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <MessageCircle className="w-3 h-3" />
              <span className="hidden sm:inline">WhatsApp {COMPANY_INFO.whatsappDisplay}</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>

            <Link
              to="/b2b"
              onClick={closeAll}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 text-[11px] font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Briefcase className="w-3 h-3" />
              <span>B2B Partner</span>
            </Link>

            <button
              type="button"
              onClick={() => onOpenEnquiry()}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-ink text-canvas hover:bg-white hover:text-ink text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Quick Quote</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <header
        className="sticky top-2 sm:top-3 z-50 px-3 sm:px-6 lg:px-8 pointer-events-none"
        onMouseLeave={() => setActiveDropdown(null)}
      >
        <div className="max-w-[1440px] mx-auto nav-glass rounded-full border border-divider-subtle px-4 sm:px-6 py-2.5 pointer-events-auto flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link
            to="/"
            onClick={closeAll}
            className="shrink-0 focus-visible:rounded-lg"
            aria-label="Galaxy World Travels Services Home"
          >
            <BrandLogo variant="dark" showTagline={false} compact />
          </Link>

          {/* Center-Left: Search Input (desktop xl+) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden xl:flex items-center bg-canvas/70 border border-divider-subtle rounded-full px-3.5 py-1.5 w-48 focus-within:border-brand-green transition-colors shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-muted shrink-0 mr-2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your trip…"
              aria-label="Search your trip"
              className="w-full bg-transparent text-xs text-ink placeholder:text-muted focus:outline-none"
            />
          </form>

          {/* Center: Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-ink"
          >
            {/* Destinations */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('destinations')}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveDropdown(activeDropdown === 'destinations' ? null : 'destinations')
                }
                aria-expanded={activeDropdown === 'destinations'}
                className="group relative py-1.5 inline-flex items-center gap-1 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
              >
                <span>Destinations</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
              </button>
              {activeDropdown === 'destinations' && (
                <div className="absolute left-0 top-full pt-3 w-56 z-50">
                  <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-2">
                    <Link
                      to="/destinations"
                      onClick={closeAll}
                      className="block px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-[0.16em] text-muted hover:bg-canvas-secondary/60 hover:text-ink"
                    >
                      All Destinations
                    </Link>
                    {DESTINATIONS.map((dest) => (
                      <Link
                        key={dest.slug}
                        to={`/destinations/${dest.slug}`}
                        onClick={closeAll}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60 transition-colors"
                      >
                        <span>{dest.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Holiday Packages */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('packages')}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveDropdown(activeDropdown === 'packages' ? null : 'packages')
                }
                aria-expanded={activeDropdown === 'packages'}
                className="group relative py-1.5 inline-flex items-center gap-1 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
              >
                <span>Holiday Packages</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
              </button>
              {activeDropdown === 'packages' && (
                <div className="absolute left-0 top-full pt-3 w-64 z-50">
                  <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-2">
                    <Link
                      to="/tours"
                      onClick={closeAll}
                      className="block px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-[0.16em] text-muted hover:bg-canvas-secondary/60 hover:text-ink"
                    >
                      View All Journeys
                    </Link>
                    {PACKAGE_CATEGORIES.map((category) => (
                      <Link
                        key={category}
                        to={`/tours?category=${encodeURIComponent(category)}`}
                        onClick={closeAll}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60 transition-colors"
                      >
                        <span>{category}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Activities */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('activities')}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveDropdown(activeDropdown === 'activities' ? null : 'activities')
                }
                aria-expanded={activeDropdown === 'activities'}
                className="group relative py-1.5 inline-flex items-center gap-1 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
              >
                <span>Activities</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
              </button>
              {activeDropdown === 'activities' && (
                <div className="absolute left-0 top-full pt-3 w-60 z-50">
                  <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-2">
                    {ACTIVITIES.map((act) => (
                      <Link
                        key={act.id}
                        to={`/tours?activity=${encodeURIComponent(act.slug)}`}
                        onClick={closeAll}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60 transition-colors"
                      >
                        <span>{act.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/contact?service=flight"
              onClick={closeAll}
              className="group relative py-1.5 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
            >
              <span>Flight</span>
              <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
            </Link>

            <Link
              to="/contact?service=car-rental"
              onClick={closeAll}
              className="group relative py-1.5 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
            >
              <span>Car Rental</span>
              <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
            </Link>

            {/* Company */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('company')}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveDropdown(activeDropdown === 'company' ? null : 'company')
                }
                aria-expanded={activeDropdown === 'company'}
                className="group relative py-1.5 inline-flex items-center gap-1 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
              >
                <span>Company</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
              </button>
              {activeDropdown === 'company' && (
                <div className="absolute right-0 top-full pt-3 w-52 z-50">
                  <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-2">
                    <Link
                      to="/about"
                      onClick={closeAll}
                      className="block px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60"
                    >
                      About Us
                    </Link>
                    <Link
                      to="/team"
                      onClick={closeAll}
                      className="block px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60"
                    >
                      Our Team
                    </Link>
                    <Link
                      to="/contact"
                      onClick={closeAll}
                      className="block px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60"
                    >
                      Contact Us
                    </Link>
                    <Link
                      to="/gallery"
                      onClick={closeAll}
                      className="block px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60"
                    >
                      Photo Gallery
                    </Link>
                    <Link
                      to="/faq"
                      onClick={closeAll}
                      className="block px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60"
                    >
                      FAQ
                    </Link>
                    <Link
                      to="/legals"
                      onClick={closeAll}
                      className="block px-3.5 py-2.5 rounded-xl text-sm text-ink hover:bg-canvas-secondary/60"
                    >
                      Legals
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/blog"
              onClick={closeAll}
              className="group relative py-1.5 hover:text-bronze-hover transition-colors whitespace-nowrap shrink-0"
            >
              <span>Blog</span>
              <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-bronze-hover transition-all duration-200 group-hover:w-full" />
            </Link>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenEnquiry()}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-ink text-canvas text-[11px] sm:text-xs font-medium tracking-wide shadow-md hover:bg-brand-green transition-colors whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">Plan Trip</span>
              <span className="hidden sm:inline">Plan Your Trip</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <Link
              to="/login"
              onClick={closeAll}
              className="hidden md:inline-flex items-center px-4 py-2 rounded-full border border-ink text-ink text-xs font-medium hover:bg-ink hover:text-canvas transition-colors whitespace-nowrap shrink-0"
            >
              Log In
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-divider-subtle text-ink hover:bg-canvas-secondary/60 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Drawer (bg-[#E7E3DA], z-40) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-canvas overflow-y-auto pt-28 pb-12 px-6 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="max-w-lg mx-auto space-y-8">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-white/70 border border-divider-subtle rounded-full px-4 py-2.5"
            >
              <Search className="w-4 h-4 text-muted mr-2.5 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your trip…"
                aria-label="Search your trip"
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
            </form>

            <div className="space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted mb-3">
                  Destinations
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DESTINATIONS.map((dest) => (
                    <Link
                      key={dest.slug}
                      to={`/destinations/${dest.slug}`}
                      onClick={closeAll}
                      className="px-3 py-2.5 rounded-xl bg-canvas-secondary/50 text-sm font-medium text-ink text-center"
                    >
                      {dest.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted mb-3">
                  Activities
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {ACTIVITIES.map((act) => (
                    <Link
                      key={act.id}
                      to={`/tours?activity=${encodeURIComponent(act.slug)}`}
                      onClick={closeAll}
                      className="flex items-center justify-between py-2.5 border-b border-divider-subtle text-base font-display text-ink"
                    >
                      <span>{act.name}</span>
                      <ArrowUpRight className="w-4 h-4 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  to="/tours"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Holiday Packages
                </Link>
                <Link
                  to="/contact?service=flight"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Flight Desk
                </Link>
                <Link
                  to="/contact?service=car-rental"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Car Rental
                </Link>
                <Link
                  to="/blog"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Blog
                </Link>
                <Link
                  to="/about"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  About Us
                </Link>
                <Link
                  to="/team"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Our Team
                </Link>
                <Link
                  to="/legals"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Legals
                </Link>
                <Link
                  to="/login"
                  onClick={closeAll}
                  className="py-2.5 text-sm font-medium text-ink border-b border-divider-subtle"
                >
                  Log In
                </Link>
              </div>
            </div>

            <div className="pt-4 space-y-3">
              <button
                type="button"
                onClick={() => {
                  closeAll();
                  onOpenEnquiry();
                }}
                className="w-full py-3.5 px-6 rounded-full bg-ink text-canvas text-sm font-medium flex items-center justify-center gap-2"
              >
                <span>Plan Your Trip</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              {/* Utility links at bottom of mobile drawer */}
              <div className="pt-4 border-t border-divider-subtle flex flex-wrap items-center justify-between gap-3 text-xs text-body">
                <Link to="/contact" onClick={closeAll} className="hover:text-brand-green">
                  24/7 Support
                </Link>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand-green tabular-nums"
                >
                  WhatsApp {COMPANY_INFO.whatsappDisplay}
                </a>
                <Link to="/b2b" onClick={closeAll} className="hover:text-brand-green">
                  B2B Partner
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
