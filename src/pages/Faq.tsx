import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/siteData';

export default function Faq() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Frequently Asked Questions
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink">
            Planning &amp; Flight Notes
          </h1>
        </div>

        <div className="divide-y divide-divider-subtle border-b border-divider-subtle">
          {FAQS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-2xl sm:text-3xl text-ink">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-muted shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-ink' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm sm:text-base text-body leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
