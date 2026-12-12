import { useEffect, useState, type FormEvent } from 'react';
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
  ShoppingBag,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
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
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<DropdownKey>(null);
  const [floatingDropdown, setFloatingDropdown] = useState<'destinations' | 'packages' | 'activities' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 120;
      setIsScrolled(scrolled);
      if (!scrolled) {
        setFloatingDropdown(null);
      } else {
        setActiveDropdown(null);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    setFloatingDropdown(null);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Full Top Header (Scrolls away naturally; does NOT stick as a whole header) */}
      <header className="relative z-40 bg-canvas border-b border-divider-subtle">
        {/* Top Utility Bar */}
        <div className="bg-brand-green text-white border-b border-white/15">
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

        {/* Main Header Row */}
        <div
          className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-6 xl:px-10 py-3 flex items-center justify-between gap-3 xl:gap-4"
          onMouseLeave={() => setActiveDropdown(null)}
        >
          {/* Left: Brand Logo + Tagline */}
          <Link
            to="/"
            onClick={closeAll}
            className="shrink-0 focus-visible:rounded-lg"
            aria-label="Galaxy World Travels Services Home"
          >
            <span className="hidden sm:inline-flex">
              <BrandLogo variant="dark" showTagline />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandLogo variant="dark" showTagline={false} compact />
            </span>
          </Link>

          {/* Center-Left: Search Input (desktop xl+) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden xl:flex items-center bg-white/75 border border-divider-subtle rounded-full px-3.5 py-1.5 w-48 focus-within:border-brand-green transition-colors shrink-0"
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

          {/* Center: Full Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-3 xl:gap-5 text-[12px] xl:text-[13px] font-medium text-ink"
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
                <span>
                  <span className="hidden xl:inline">Holiday </span>Packages
                </span>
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

          {/* Right: Main Header Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open Trip Cart (${totalItems} items)`}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-divider-subtle bg-white/75 text-ink hover:border-brand-green hover:text-brand-green text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Cart</span>
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold ${
                  totalItems > 0 ? 'bg-brand-green text-white' : 'bg-canvas-secondary text-ink'
                }`}
              >
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenEnquiry()}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-ink text-canvas text-xs font-medium tracking-wide shadow-sm hover:bg-brand-green transition-colors whitespace-nowrap shrink-0"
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
              Trip Desk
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

      {/* Sticky Floating Button-Only Pill on Scroll (Not the whole header—just the quick action & nav buttons) */}
      <div
        aria-hidden={!isScrolled}
        onMouseLeave={() => setFloatingDropdown(null)}
        className={`fixed top-3 left-1/2 -translate-x-1/2 z-50 max-w-[95vw] transition-all duration-300 ease-out ${
          isScrolled && !mobileOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="nav-glass rounded-full border border-divider-subtle px-2 sm:px-3 py-1.5 shadow-[0_14px_38px_rgba(23,25,24,0.18)] flex items-center gap-1 sm:gap-1.5">
          {/* Destinations quick button (md+) */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() =>
                setFloatingDropdown(floatingDropdown === 'destinations' ? null : 'destinations')
              }
              className="px-3 py-1.5 rounded-full text-xs font-medium text-ink hover:bg-canvas-secondary/70 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Destinations</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>
            {floatingDropdown === 'destinations' && (
              <div className="absolute left-0 top-full pt-2.5 w-48 z-50">
                <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-1.5">
                  {DESTINATIONS.map((dest) => (
                    <Link
                      key={dest.slug}
                      to={`/destinations/${dest.slug}`}
                      onClick={closeAll}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-canvas-secondary/60"
                    >
                      <span>{dest.name}</span>
                      <ArrowUpRight className="w-3 h-3 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Packages quick button (sm+) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() =>
                setFloatingDropdown(floatingDropdown === 'packages' ? null : 'packages')
              }
              className="px-3 py-1.5 rounded-full text-xs font-medium text-ink hover:bg-canvas-secondary/70 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Packages</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>
            {floatingDropdown === 'packages' && (
              <div className="absolute left-0 top-full pt-2.5 w-56 z-50">
                <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-1.5">
                  <Link
                    to="/tours"
                    onClick={closeAll}
                    className="block px-3 py-2 rounded-xl text-[11px] font-mono uppercase tracking-[0.14em] text-muted hover:bg-canvas-secondary/60"
                  >
                    All Packages
                  </Link>
                  {PACKAGE_CATEGORIES.map((category) => (
                    <Link
                      key={category}
                      to={`/tours?category=${encodeURIComponent(category)}`}
                      onClick={closeAll}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-canvas-secondary/60"
                    >
                      <span>{category}</span>
                      <ArrowUpRight className="w-3 h-3 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Activities quick button (lg+) */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() =>
                setFloatingDropdown(floatingDropdown === 'activities' ? null : 'activities')
              }
              className="px-3 py-1.5 rounded-full text-xs font-medium text-ink hover:bg-canvas-secondary/70 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Activities</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>
            {floatingDropdown === 'activities' && (
              <div className="absolute left-0 top-full pt-2.5 w-56 z-50">
                <div className="bg-canvas border border-divider-subtle rounded-2xl shadow-xl p-1.5">
                  {ACTIVITIES.map((act) => (
                    <Link
                      key={act.id}
                      to={`/tours?activity=${encodeURIComponent(act.slug)}`}
                      onClick={closeAll}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-canvas-secondary/60"
                    >
                      <span>{act.name}</span>
                      <ArrowUpRight className="w-3 h-3 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/tours"
            onClick={closeAll}
            className="sm:hidden px-3 py-1.5 rounded-full text-xs font-medium text-ink hover:bg-canvas-secondary/70 transition-colors whitespace-nowrap"
          >
            Tours
          </Link>

          <Link
            to="/tours?activity=helicopter-tours"
            onClick={closeAll}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-full text-xs font-medium text-ink hover:bg-canvas-secondary/70 transition-colors items-center gap-1 whitespace-nowrap"
          >
            <Compass className="w-3 h-3 text-brand-green" />
            <span>Heli Tours</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open Trip Cart (${totalItems} items)`}
            className="px-3 py-1.5 rounded-full border border-divider-subtle bg-white/85 text-ink hover:border-brand-green hover:text-brand-green text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-semibold ${
                totalItems > 0 ? 'bg-brand-green text-white' : 'bg-canvas-secondary text-ink'
              }`}
            >
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenEnquiry()}
            className="px-3.5 sm:px-4 py-1.5 rounded-full bg-ink text-canvas hover:bg-brand-green text-xs font-medium transition-colors inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span className="sm:hidden">Plan</span>
            <span className="hidden sm:inline">Plan Your Trip</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-divider-subtle text-ink hover:bg-canvas-secondary/60 transition-colors shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Full-Screen Mobile Drawer (bg-[#E7E3DA], z-40) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-canvas overflow-y-auto pt-8 pb-12 px-6 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="max-w-lg mx-auto space-y-8">
            <div className="flex items-center justify-between pb-4 border-b border-divider-subtle">
              <Link to="/" onClick={closeAll}>
                <BrandLogo variant="dark" showTagline={false} compact />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-divider-subtle text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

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
                  Trip Desk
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
