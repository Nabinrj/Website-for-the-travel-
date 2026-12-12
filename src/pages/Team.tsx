import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';

const DEPARTMENTS = [
  {
    code: '01',
    role: 'Kathmandu Trekking & Trail Operations',
    summary:
      'Coordinates guide assignments, teahouse staging, regional permits, and domestic mountain flights across Everest, Annapurna, Manaslu, and Mustang.',
  },
  {
    code: '02',
    role: 'Nepal Heli Services Aviation Desk',
    summary:
      'Monitors early-morning weather windows and coordinates private charters and shared sightseeing requests from Kathmandu and Pokhara.',
  },
  {
    code: '03',
    role: 'Regional Crossings — Bhutan & Tibet',
    summary:
      'Aligns cross-border schedules, regional partner logistics, and hotel connections for multi-country Himalayan itineraries.',
  },
  {
    code: '04',
    role: 'Ticketing, Car Rental & 24/7 Support',
    summary:
      'Handles air ticketing, private vehicle transfers across Nepal, and direct WhatsApp traveller assistance around the clock.',
  },
];

export default function Team() {
  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-14">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Our Team · {COMPANY_INFO.officeAddress}
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink">
            The Kathmandu Desk
          </h1>
          <p className="mt-4 text-base text-body max-w-2xl leading-relaxed">
            Every journey is managed directly by our operations desks in Thamel—combining 26 years of local trekking, cultural, and aviation coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {DEPARTMENTS.map((dept) => (
            <div
              key={dept.code}
              className="rounded-2xl border border-divider-subtle bg-white/45 p-7 space-y-3"
            >
              <p className="font-mono text-xs tracking-[0.22em] uppercase text-bronze">
                Desk {dept.code}
              </p>
              <h2 className="font-display text-3xl text-ink">{dept.role}</h2>
              <p className="text-sm text-body leading-relaxed">{dept.summary}</p>
            </div>
          ))}
        </div>

        <div className="pt-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-brand-green transition-colors"
          >
            <span>Contact Our Kathmandu Team</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
