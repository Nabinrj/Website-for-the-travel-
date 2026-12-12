import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import CurrencySwitcher from './CurrencySwitcher';
import EditorialImage from './EditorialImage';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { buildWhatsAppUrl } from '../utils/formatters';

interface TripCartDrawerProps {
  onEnquireCart: (firstPackageSlug?: string) => void;
}

export default function TripCartDrawer({ onEnquireCart }: TripCartDrawerProps) {
  const {
    items,
    isCartOpen,
    totalItems,
    pricedTotalUsd,
    hasOnRequestItems,
    removeFromCart,
    updateTravellers,
    updateDepartureMode,
    clearCart,
    closeCart,
  } = useCart();

  const { formatPerPerson, formatTotal, isIndicativeCurrency } = usePreferences();

  useEffect(() => {
    if (!isCartOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const whatsAppCartLines = items
    .map(
      (item, i) =>
        `${i + 1}. ${item.pkg.title} (${
          item.departureMode === 'private' ? 'Private' : 'Shared Group'
        } · ${item.travellers} pax · ${
          item.lineTotalUsd > 0 ? formatTotal(item.lineTotalUsd) : 'Price on request'
        })`
    )
    .join('\n');

  const whatsAppCartUrl = buildWhatsAppUrl(
    `Hello Galaxy World Travels, I would like to plan these journeys from my Trip Cart:\n${whatsAppCartLines}`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-cart-title"
      className="fixed inset-0 z-50 bg-ink/65 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <aside className="relative w-full max-w-md bg-canvas border-l border-divider-subtle h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-divider-subtle flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-4 h-4 text-brand-green shrink-0" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
                Itinerary Shortlist
              </p>
              <h2 id="trip-cart-title" className="font-display text-2xl text-ink leading-none truncate">
                Your Trip Cart ({totalItems})
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <CurrencySwitcher compact />
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close trip cart"
              className="w-9 h-9 rounded-full border border-divider-subtle flex items-center justify-center text-ink hover:bg-canvas-secondary/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center space-y-4 py-10">
              <div className="w-14 h-14 rounded-full bg-canvas-secondary/70 flex items-center justify-center text-brand-green">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <h3 className="font-display text-2xl text-ink">Your trip cart is empty</h3>
                <p className="text-sm text-body leading-relaxed">
                  Add treks, helicopter flights, or cultural tours to compare group vs. private pricing and submit one combined enquiry.
                </p>
              </div>
              <Link
                to="/tours"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-green text-white text-xs font-medium hover:bg-ink transition-colors"
              >
                <span>Browse Journeys</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.slug}
                className="rounded-2xl border border-divider-subtle bg-white/55 p-3.5 space-y-3"
              >
                <div className="flex gap-3.5 items-start">
                  <Link
                    to={`/tours/${item.slug}`}
                    onClick={closeCart}
                    className="w-20 h-16 rounded-xl overflow-hidden shrink-0 block"
                  >
                    <EditorialImage
                      src={item.pkg.image}
                      alt={item.pkg.imageAlt}
                      label={item.pkg.title}
                      objectPosition={item.pkg.imagePosition}
                      className="w-full h-full"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-muted truncate">
                      {item.pkg.destination} · {item.pkg.durationDays}{' '}
                      {item.pkg.durationDays === 1 ? 'Day' : 'Days'}
                    </p>
                    <Link
                      to={`/tours/${item.slug}`}
                      onClick={closeCart}
                      className="font-display text-xl text-ink leading-tight hover:text-brand-green transition-colors block truncate"
                    >
                      {item.pkg.title}
                    </Link>
                    <p className="text-xs text-body mt-0.5 tabular-nums">
                      {item.adjustedPerPersonUsd > 0
                        ? formatPerPerson(item.adjustedPerPersonUsd)
                        : 'Price on request'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.slug)}
                    aria-label={`Remove ${item.pkg.title} from trip cart`}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Departure Mode Toggle + Traveller Stepper */}
                <div className="pt-2.5 border-t border-divider-subtle flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex p-0.5 rounded-full border border-divider-subtle bg-canvas">
                    <button
                      type="button"
                      onClick={() => updateDepartureMode(item.slug, 'shared')}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                        item.departureMode === 'shared'
                          ? 'bg-brand-green text-white'
                          : 'text-body hover:text-ink'
                      }`}
                    >
                      {item.pkg.activitySlug === 'helicopter-tours' ? 'Shared Seat' : 'Group'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateDepartureMode(item.slug, 'private')}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                        item.departureMode === 'private'
                          ? 'bg-ink text-canvas'
                          : 'text-body hover:text-ink'
                      }`}
                    >
                      Private
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-divider-subtle bg-canvas">
                      <button
                        type="button"
                        onClick={() => updateTravellers(item.slug, item.travellers - 1)}
                        aria-label={`Decrease travellers for ${item.pkg.title}`}
                        className="w-7 h-7 flex items-center justify-center text-ink hover:text-brand-green"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold text-ink tabular-nums">
                        {item.travellers}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateTravellers(item.slug, item.travellers + 1)}
                        aria-label={`Increase travellers for ${item.pkg.title}`}
                        className="w-7 h-7 flex items-center justify-center text-ink hover:text-brand-green"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-ink tabular-nums min-w-[76px] text-right">
                      {item.lineTotalUsd > 0 ? formatTotal(item.lineTotalUsd) : 'On Request'}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Actions */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-divider-subtle bg-canvas-secondary/40 space-y-4">
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted">
                  Estimated Total
                </span>
                <span className="font-display text-3xl text-ink tabular-nums">
                  {pricedTotalUsd > 0 ? formatTotal(pricedTotalUsd) : 'On Request'}
                </span>
              </div>
              {isIndicativeCurrency && (
                <p className="text-[11px] text-muted">
                  Indicative conversion displayed; final invoices confirm exact USD/NPR rates.
                </p>
              )}
              {hasOnRequestItems && (
                <p className="text-[11px] text-body">
                  Includes custom-quoted helicopter or cross-border route(s). Final quote issued by our Kathmandu desk.
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  onEnquireCart(items[0]?.slug);
                }}
                className="w-full py-3 px-5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors flex items-center justify-center gap-2"
              >
                <span>Submit Combined Enquiry ({totalItems})</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={whatsAppCartUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-full bg-brand-green text-white text-xs font-medium hover:bg-ink transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Send via WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={clearCart}
                  className="py-2.5 px-4 rounded-full border border-divider-subtle text-xs font-medium text-body hover:text-ink hover:border-ink transition-colors whitespace-nowrap"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
