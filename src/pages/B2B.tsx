import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/formatters';

interface B2BProps {
  onOpenEnquiry: (packageSlug?: string) => void;
}

export default function B2B({ onOpenEnquiry }: B2BProps) {
  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-brand-green mb-3">
            Agency &amp; Trade Desk
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink max-w-4xl leading-[1.06]">
            B2B Ground Handling &amp; Aviation Partner Services
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6 text-base text-body-deep leading-relaxed">
            <p>
              Galaxy World Travels Services partners with outbound travel agencies, expedition organisers, and private concierges worldwide to deliver dependable ground operations across Nepal, Bhutan, and Tibet.
            </p>
            <p>
              From Kathmandu airport meet-and-greet and private vehicle fleets to licensed trekking leadership and Nepal Heli Services charters, our Thamel team operates as a single responsive point of contact.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-divider-subtle bg-canvas-secondary/45 p-6 sm:p-8 space-y-5">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
              Trade Enquiries
            </p>
            <p className="text-sm text-body leading-relaxed">
              Reach our Kathmandu B2B desk directly for confidential net tariffs, group allocations, or custom series departures.
            </p>
            <div className="space-y-3 pt-2">
              <a
                href={buildWhatsAppUrl('Hello Galaxy World Travels, I am reaching out regarding a B2B Partner enquiry.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-full bg-brand-green text-white text-sm font-medium hover:bg-ink transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp B2B Desk</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenEnquiry()}
                className="w-full py-3 px-5 rounded-full border border-ink text-ink text-sm font-medium hover:bg-ink hover:text-canvas transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Open Enquiry Form</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
