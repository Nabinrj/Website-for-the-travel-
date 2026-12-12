import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, ShoppingBag, X } from 'lucide-react';
import CurrencySwitcher from './CurrencySwitcher';
import { useCart } from '../context/CartContext';
import {
  calculateAdjustedPerPersonUsd,
  usePreferences,
  type DepartureMode,
} from '../context/PreferencesContext';
import { PACKAGES } from '../data/siteData';
import { submitEnquiry } from '../services/enquiries';
import { buildWhatsAppUrl } from '../utils/formatters';

interface EnquiryModalProps {
  isOpen: boolean;
  initialPackageSlug?: string;
  onClose: () => void;
}

export default function EnquiryModal({
  isOpen,
  initialPackageSlug,
  onClose,
}: EnquiryModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(
    initialPackageSlug || PACKAGES[0].slug
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [travellers, setTravellers] = useState('2');
  const [departureMode, setDepartureMode] = useState<DepartureMode>('shared');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const { items: cartItems, pricedTotalUsd } = useCart();
  const { currency, formatTotal } = usePreferences();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  useEffect(() => {
    if (initialPackageSlug) {
      setSelectedSlug(initialPackageSlug);
    }
  }, [initialPackageSlug]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedPackage =
    PACKAGES.find((p) => p.slug === selectedSlug) ?? PACKAGES[0];
  const paxCount = Math.max(1, Math.min(30, Number.parseInt(travellers, 10) || 2));

  const singlePackagePerPerson = calculateAdjustedPerPersonUsd(
    selectedPackage.priceUsd,
    paxCount,
    departureMode
  );
  const singleEstimateUsd =
    singlePackagePerPerson > 0 ? singlePackagePerPerson * paxCount : 0;

  const estimatedTotalDisplay =
    cartItems.length > 0 && pricedTotalUsd > 0
      ? formatTotal(pricedTotalUsd)
      : singleEstimateUsd > 0
      ? formatTotal(singleEstimateUsd)
      : 'Price on request';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!consent) {
      nextErrors.consent = 'Please confirm the enquiry consent checkbox.';
    }

    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const saved = await submitEnquiry({
        fullName,
        email,
        phone,
        preferredDate,
        packageSlug: selectedPackage.slug,
        packageTitle: selectedPackage.title,
        departureMode,
        travellers: paxCount,
        currency,
        estimatedTotalDisplay,
        cartItems: cartItems.map((c) => ({
          slug: c.slug,
          title: c.pkg.title,
          travellers: c.travellers,
          departureMode: c.departureMode,
        })),
        notes: message,
        source: 'enquiry-modal',
        consentAccepted: true,
      });
      setReferenceCode(saved.referenceCode);
    } catch {
      setSubmitError(
        'Could not save right now. Please try again or reach our Kathmandu team directly on WhatsApp below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setReferenceCode(null);
    setSubmitError('');
    setErrors({});
    onClose();
  };

  const cartSummaryText =
    cartItems.length > 0
      ? ` Trip Cart (${cartItems
          .map(
            (c) =>
              `${c.pkg.title} x${c.travellers} (${
                c.departureMode === 'private' ? 'Private' : 'Shared'
              })`
          )
          .join(', ')}).`
      : '';

  const refSnippet = referenceCode ? ` [Ref: ${referenceCode}]` : '';
  const whatsAppSummary = `Hello Galaxy World Travels,${refSnippet} I am inquiring about: ${
    selectedPackage.title
  } (${paxCount} traveller(s), ${
    departureMode === 'private' ? 'Private' : 'Shared Group'
  }${preferredDate ? `, preferred date ${preferredDate}` : ''}, est. ${estimatedTotalDisplay}).${cartSummaryText} Name: ${
    fullName || 'Traveller'
  }. ${message ? `Notes: ${message}` : ''}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-canvas border border-divider-subtle rounded-2xl shadow-2xl p-6 sm:p-8 my-8">
        <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-divider-subtle">
          <div>
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-brand-green mb-1">
              Kathmandu Operations · Enquiry Desk
            </p>
            <h2 id="enquiry-modal-title" className="font-display text-3xl text-ink">
              Plan Your Trip
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <CurrencySwitcher compact />
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close enquiry modal"
              className="w-10 h-10 rounded-full border border-divider-subtle flex items-center justify-center text-ink hover:bg-canvas-secondary/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {referenceCode ? (
          <div className="space-y-6 py-4" aria-live="polite">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-green/10 border border-brand-green/30 text-ink">
              <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p className="text-sm font-semibold">
                  Enquiry Logged · Reference {referenceCode}
                </p>
                <p className="text-sm text-body leading-relaxed">
                  Your itinerary request has been saved for our Thamel Kathmandu team. For faster flight or weather-window confirmation, continue directly on WhatsApp with your reference code.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-canvas-secondary/45 border border-divider-subtle text-sm space-y-1.5">
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                  Saved Journey Brief
                </p>
                <span className="font-mono text-xs font-semibold text-brand-green tabular-nums">
                  {referenceCode}
                </span>
              </div>
              <p className="font-medium text-ink">{selectedPackage.title}</p>
              <p className="text-body tabular-nums">
                {paxCount} traveller(s) · {departureMode === 'private' ? 'Private' : 'Shared Group'} ·{' '}
                {estimatedTotalDisplay}
                {preferredDate ? ` · Preferred date: ${preferredDate}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={buildWhatsAppUrl(whatsAppSummary)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-6 rounded-full bg-brand-green text-white text-sm font-medium hover:bg-ink transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp Now</span>
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="py-3 px-6 rounded-full border border-ink text-ink text-sm font-medium hover:bg-ink hover:text-canvas transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {cartItems.length > 0 && (
              <div className="p-3.5 rounded-xl bg-brand-green/8 border border-brand-green/25 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-brand-green">
                  <span className="inline-flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Trip Cart Shortlist ({cartItems.length})</span>
                  </span>
                  <span className="tabular-nums font-semibold">{estimatedTotalDisplay}</span>
                </div>
                <p className="text-xs text-ink leading-relaxed">
                  {cartItems
                    .map(
                      (item) =>
                        `${item.pkg.title} (${item.travellers} pax · ${
                          item.departureMode === 'private' ? 'Private' : 'Shared'
                        })`
                    )
                    .join(' · ')}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="enq-name"
                  className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="enq-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                  placeholder="Your name"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enq-email"
                  className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                >
                  Email *
                </label>
                <input
                  id="enq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="enq-phone"
                  className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                  placeholder="+1 / +44 / +977 ..."
                />
              </div>

              <div>
                <label
                  htmlFor="enq-journey"
                  className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                >
                  Preferred Journey
                </label>
                <select
                  id="enq-journey"
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                >
                  {PACKAGES.map((pkg) => (
                    <option key={pkg.slug} value={pkg.slug}>
                      {pkg.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="enq-date"
                  className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                >
                  Preferred Date
                </label>
                <input
                  id="enq-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                />
              </div>

              <div>
                <label
                  htmlFor="enq-travellers"
                  className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                >
                  Travellers
                </label>
                <input
                  id="enq-travellers"
                  type="number"
                  min={1}
                  max={30}
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green tabular-nums"
                />
              </div>

              <div>
                <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5">
                  Departure Format
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 h-11 rounded-xl bg-white/80 border border-divider-subtle">
                  <button
                    type="button"
                    onClick={() => setDepartureMode('shared')}
                    className={`rounded-lg text-xs font-medium transition-colors ${
                      departureMode === 'shared'
                        ? 'bg-brand-green text-white'
                        : 'text-body hover:text-ink'
                    }`}
                  >
                    Shared
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepartureMode('private')}
                    className={`rounded-lg text-xs font-medium transition-colors ${
                      departureMode === 'private'
                        ? 'bg-ink text-canvas'
                        : 'text-body hover:text-ink'
                    }`}
                  >
                    Private
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="enq-message"
                className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
              >
                Message &amp; Preferences
              </label>
              <textarea
                id="enq-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your preferred pace, airport dates, or private helicopter charter questions..."
                className="w-full p-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-xs text-body cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-divider-subtle text-brand-green focus:ring-brand-green"
                />
                <span>
                  I agree to send this trip enquiry to Galaxy World Travels Services so our Kathmandu team can reply with dates, permits, and availability.
                </span>
              </label>
              {errors.consent && (
                <p className="mt-1 text-xs text-red-700" role="alert">
                  {errors.consent}
                </p>
              )}
            </div>

            {submitError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3" role="alert">
                {submitError}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  Estimated Tariff ({currency})
                </span>
                <span className="text-sm font-semibold text-ink tabular-nums">
                  {estimatedTotalDisplay}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={buildWhatsAppUrl(whatsAppSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-brand-green hover:text-ink transition-colors underline underline-offset-4"
                >
                  WhatsApp Only
                </a>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-ink text-canvas text-sm font-medium hover:bg-brand-green disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {submitting ? 'Saving Enquiry...' : 'Submit Enquiry'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
