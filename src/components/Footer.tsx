import { Link } from 'react-router-dom';
import { ArrowUp, Award } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { COMPANY_INFO, DESTINATIONS } from '../data/siteData';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-ink text-divider border-t border-white/10 pt-16 sm:pt-20 pb-10 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              <BrandLogo variant="light" showTagline />
            </Link>
            <p className="text-sm text-divider/80 leading-relaxed max-w-sm">
              {COMPANY_INFO.brandName} &amp; {COMPANY_INFO.divisionName} — planning Himalayan treks, cultural journeys, and mountain flights from {COMPANY_INFO.officeAddress} with {COMPANY_INFO.experienceYears} years of experience.
            </p>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-white/15 text-xs text-divider/85">
              <Award className="w-4 h-4 text-bronze shrink-0" />
              <span>Tourism associations &amp; credentials — client badge pending</span>
            </div>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-canvas">
              Company
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-canvas transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-canvas transition-colors">
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-canvas transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-canvas transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-canvas transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-canvas">
              Useful Links
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/legals#terms" className="hover:text-canvas transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/legals#payment" className="hover:text-canvas transition-colors">
                  Payment Procedure
                </Link>
              </li>
              <li>
                <Link to="/legals#privacy" className="hover:text-canvas transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/b2b" className="hover:text-canvas transition-colors">
                  B2B Partner
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-canvas transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Destinations */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-canvas">
              Destinations
            </p>
            <ul className="space-y-2.5 text-sm">
              {DESTINATIONS.map((dest) => (
                <li key={dest.slug}>
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="hover:text-canvas transition-colors"
                  >
                    {dest.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/tours" className="hover:text-canvas transition-colors">
                  All Packages
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-canvas">
              Kathmandu Desk
            </p>
            <div className="space-y-2.5 text-sm">
              <p>{COMPANY_INFO.officeAddress}</p>
              <p>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-green-light hover:text-canvas transition-colors tabular-nums"
                >
                  WhatsApp {COMPANY_INFO.whatsappDisplay}
                </a>
              </p>
              <p className="text-xs text-divider/65 leading-relaxed">
                {COMPANY_INFO.emailNote}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-divider/70">
          <p>© 2026 Galaxy World Travels Services P. Ltd. All rights reserved.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 text-canvas hover:border-bronze transition-colors whitespace-nowrap"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
