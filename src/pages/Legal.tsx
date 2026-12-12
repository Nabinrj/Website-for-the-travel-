import { COMPANY_INFO } from '../data/siteData';

export default function Legal() {
  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-4xl mx-auto space-y-14">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Company Policies
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink">
            Legal &amp; Booking Notices
          </h1>
        </div>

        <section id="terms" className="space-y-3 scroll-mt-28">
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-bronze">
            01 · Terms &amp; Conditions
          </p>
          <h2 className="font-display text-3xl text-ink">Terms &amp; Conditions</h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            Itineraries across Nepal, Bhutan, and Tibet remain subject to mountain weather windows, regional aviation schedules, and local authority regulations. Final confirmed departure terms are provided in writing by {COMPANY_INFO.brandName} upon booking confirmation.
          </p>
        </section>

        <section id="payment" className="space-y-3 pt-8 border-t border-divider-subtle scroll-mt-28">
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-bronze">
            02 · Payment Procedure
          </p>
          <h2 className="font-display text-3xl text-ink">Payment Procedure</h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            This frontend showcase does not process online card payments. Confirmed bookings and deposit instructions are handled directly through our Kathmandu office once dates, group count, and route availability are verified.
          </p>
        </section>

        <section id="privacy" className="space-y-3 pt-8 border-t border-divider-subtle scroll-mt-28">
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-bronze">
            03 · Privacy Policy
          </p>
          <h2 className="font-display text-3xl text-ink">Privacy Notice</h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            No passport scans, payment details, or personal credentials are collected or transmitted by this frontend preview. Any traveller details shared directly over WhatsApp ({COMPANY_INFO.whatsappDisplay}) are used solely to prepare trip quotations.
          </p>
        </section>
      </div>
    </main>
  );
}
