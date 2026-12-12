import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  MessageCircle,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { COMPANY_INFO } from '../data/siteData';
import { buildWhatsAppUrl } from '../utils/formatters';

export default function Login() {
  const { items, openCart } = useCart();
  const [activeTab, setActiveTab] = useState<'traveller' | 'b2b'>('traveller');
  const [referenceCode, setReferenceCode] = useState('');
  const [travellerName, setTravellerName] = useState('');
  const [checkedMsg, setCheckedMsg] = useState<string | null>(null);

  const handleReferenceCheck = (e: FormEvent) => {
    e.preventDefault();
    const ref = referenceCode.trim().toUpperCase();
    if (!ref) return;
    setCheckedMsg(
      `Ready to check ${ref} with our Kathmandu operations desk. Click below to open WhatsApp with your reference pre-filled.`
    );
  };

  const whatsappStatusHref = buildWhatsAppUrl(
    `Hello Galaxy World Travels, please check status for Reference: ${
      referenceCode.trim().toUpperCase() || 'New Enquiry'
    }${travellerName.trim() ? ` (Name: ${travellerName.trim()})` : ''}.`
  );

  return (
    <main className="bg-canvas min-h-[78vh] py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="space-y-3">
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-brand-green">
            Kathmandu Operations Desk
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-ink leading-tight">
            Client Trip Desk &amp; Reference Check
          </h1>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            Review your saved Trip Cart, check status on an existing enquiry reference code, or connect with our B2B agency partner desk in Thamel.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Trip Desk mode"
          className="inline-flex p-1 rounded-2xl bg-canvas-secondary/50 border border-divider-subtle"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'traveller'}
            onClick={() => setActiveTab('traveller')}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'traveller'
                ? 'bg-brand-green text-white shadow-sm'
                : 'text-body hover:text-ink'
            }`}
          >
            Traveller Reference Check
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'b2b'}
            onClick={() => setActiveTab('b2b')}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'b2b'
                ? 'bg-ink text-canvas shadow-sm'
                : 'text-body hover:text-ink'
            }`}
          >
            B2B Agency Partners
          </button>
        </div>

        {activeTab === 'traveller' ? (
          <div className="rounded-2xl border border-divider-subtle bg-white/55 p-6 sm:p-8 space-y-6">
            <form onSubmit={handleReferenceCheck} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="ref-code"
                    className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted"
                  >
                    Enquiry Reference Code
                  </label>
                  <input
                    id="ref-code"
                    type="text"
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    placeholder="e.g. GWT-2026-AB12CD"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-divider-subtle text-sm text-ink font-mono uppercase focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="ref-name"
                    className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted"
                  >
                    Lead Traveller Name
                  </label>
                  <input
                    id="ref-name"
                    type="text"
                    value={travellerName}
                    onChange={(e) => setTravellerName(e.target.value)}
                    placeholder="Optional"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="px-5 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Prepare Status Check</span>
                </button>

                <a
                  href={whatsappStatusHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-full bg-brand-green text-white text-xs font-medium hover:bg-ink transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Check on WhatsApp</span>
                </a>
              </div>
            </form>

            {checkedMsg && (
              <div className="rounded-xl border border-brand-green/35 bg-brand-green/8 p-4 text-xs sm:text-sm text-ink">
                {checkedMsg}
              </div>
            )}

            <div className="pt-5 border-t border-divider-subtle flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-body tabular-nums">
                Saved in Trip Cart:{' '}
                <strong className="text-ink">
                  {items.length} {items.length === 1 ? 'journey' : 'journeys'}
                </strong>
              </div>
              <button
                type="button"
                onClick={openCart}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-divider-subtle text-xs font-medium text-ink hover:border-brand-green hover:text-brand-green transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Open Trip Cart</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-divider-subtle bg-white/55 p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <Briefcase className="w-5 h-5 text-brand-green shrink-0 mt-1" />
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-ink">
                  Ground Handling &amp; Aviation Partner Desk
                </h2>
                <p className="text-sm text-body leading-relaxed">
                  International travel agencies receive direct Kathmandu net tariffs, priority helicopter charter allocations through Nepal Heli Services, and permit processing across Nepal, Bhutan, and Tibet.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/b2b"
                className="px-5 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors inline-flex items-center gap-2"
              >
                <span>Open B2B Partner Information</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a
                href={COMPANY_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-full border border-brand-green text-brand-green text-xs font-medium hover:bg-brand-green hover:text-white transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Partner Desk</span>
              </a>
            </div>
          </div>
        )}

        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
