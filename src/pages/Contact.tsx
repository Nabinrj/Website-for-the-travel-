import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, MapPin, MessageCircle, Phone } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { COMPANY_INFO } from '../data/siteData';
import { submitEnquiry } from '../services/enquiries';
import { buildWhatsAppUrl } from '../utils/formatters';

export default function Contact() {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service');
  const { currency } = usePreferences();

  const initialTopic =
    serviceParam === 'flight'
      ? 'Flight Ticketing Desk'
      : serviceParam === 'car-rental'
      ? 'Private Car & Coach Rental'
      : 'General Journey Enquiry';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(initialTopic);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const saved = await submitEnquiry({
        fullName: name,
        email,
        packageSlug: serviceParam || 'general-desk',
        packageTitle: topic,
        departureMode: 'private',
        travellers: 2,
        currency,
        estimatedTotalDisplay: 'On Request',
        cartItems: [],
        notes: message,
        topic,
        source: 'contact-page',
        consentAccepted: true,
      });
      setReferenceCode(saved.referenceCode);
    } catch {
      setError(
        'Could not save your message right now. Please message our Kathmandu desk directly on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-14">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Contact &amp; Desk Services
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink">
            {serviceParam === 'flight'
              ? 'Flight Ticketing Desk'
              : serviceParam === 'car-rental'
              ? 'Private Car & Coach Rental'
              : 'Reach Our Kathmandu Desk'}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-divider-subtle bg-white/45 p-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                    Head Office
                  </p>
                  <p className="text-base font-medium text-ink mt-1">
                    {COMPANY_INFO.brandName}
                  </p>
                  <p className="text-sm text-body">{COMPANY_INFO.officeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-divider-subtle">
                <Phone className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                    24/7 WhatsApp &amp; Phone Support
                  </p>
                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-medium text-brand-green hover:text-ink transition-colors tabular-nums mt-1 inline-block"
                  >
                    {COMPANY_INFO.whatsappDisplay}
                  </a>
                  <p className="text-xs text-muted mt-1">{COMPANY_INFO.emailNote}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-divider-subtle">
                <a
                  href={buildWhatsAppUrl(
                    `Hello Galaxy World Travels, I have an enquiry regarding: ${topic}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-5 rounded-full bg-brand-green text-white text-sm font-medium hover:bg-ink transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp Now</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-divider-subtle bg-canvas-secondary/35 p-6 sm:p-8">
            {referenceCode ? (
              <div className="space-y-5" aria-live="polite">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-green/10 border border-brand-green/30">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-ink">
                      Enquiry Saved · Reference {referenceCode}
                    </p>
                    <p className="text-sm text-body leading-relaxed">
                      Your message has been logged for our Kathmandu desk. Continue on WhatsApp if you would like immediate assistance.
                    </p>
                  </div>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    `Hello Galaxy World Travels [Ref: ${referenceCode}] (${topic}) — Name: ${name}. ${message}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-green text-white text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Continue on WhatsApp</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                    >
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                  >
                    Service Desk
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                  >
                    <option value="General Journey Enquiry">General Journey Enquiry</option>
                    <option value="Flight Ticketing Desk">Flight Ticketing Desk</option>
                    <option value="Private Car & Coach Rental">Private Car &amp; Coach Rental</option>
                    <option value="Nepal Heli Services Charter">Nepal Heli Services Charter</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted mb-1.5"
                  >
                    Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your dates, route, vehicle preference, or flight sector..."
                    className="w-full p-3.5 rounded-xl bg-white/80 border border-divider-subtle text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-700" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-full bg-ink text-canvas text-sm font-medium hover:bg-brand-green disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Saving Enquiry...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
