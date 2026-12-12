import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';

export default function Login() {
  return (
    <main className="bg-canvas min-h-[75vh] py-20 px-5 sm:px-8 flex items-center justify-center">
      <div className="max-w-lg w-full rounded-2xl border border-divider-subtle bg-white/50 p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-brand-green">
            Traveller &amp; Partner Portal
          </p>
          <h1 className="font-display text-4xl text-ink">Log In</h1>
        </div>

        <p className="text-sm sm:text-base text-body leading-relaxed">
          Account login and trip portal access will be available in the next phase. In the meantime, you can reach our Kathmandu operations team directly on WhatsApp or via the contact desk.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={COMPANY_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-full bg-brand-green text-white text-xs font-medium hover:bg-ink transition-colors inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp {COMPANY_INFO.whatsappDisplay}</span>
          </a>

          <Link
            to="/"
            className="px-5 py-3 rounded-full border border-ink text-ink text-xs font-medium hover:bg-ink hover:text-canvas transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
