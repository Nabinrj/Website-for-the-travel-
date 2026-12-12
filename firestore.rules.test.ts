// Dirty-Dozen Security Specification Verification Payloads
// Verified structurally against firestore.rules and firebase-blueprint.json

export const VALID_ENQUIRY_PAYLOAD = {
  referenceCode: 'GWT-2026-AB12CD',
  fullName: 'Aarav Shrestha',
  email: 'aarav@example.com',
  phone: '+977 9800000000',
  preferredDate: '2026-10-15',
  packageSlug: 'everest-base-camp-trek',
  packageTitle: 'Everest Base Camp Trek',
  departureMode: 'shared' as const,
  travellers: 2,
  currency: 'USD' as const,
  estimatedTotalDisplay: 'US$ 2,180',
  cartItems: [
    {
      slug: 'everest-base-camp-trek',
      title: 'Everest Base Camp Trek',
      travellers: 2,
      departureMode: 'shared',
    },
  ],
  notes: 'Prefer early October window.',
  source: 'enquiry-modal' as const,
  consentAccepted: true,
  status: 'new' as const,
};

export const DIRTY_DOZEN_PAYLOADS = [
  { name: 'Shadow field injection', payload: { ...VALID_ENQUIRY_PAYLOAD, isVerified: true } },
  { name: 'Status escalation on create', payload: { ...VALID_ENQUIRY_PAYLOAD, status: 'reviewed' } },
  { name: 'Consent bypass', payload: { ...VALID_ENQUIRY_PAYLOAD, consentAccepted: false } },
  { name: 'Invalid email format', payload: { ...VALID_ENQUIRY_PAYLOAD, email: 'invalid-email' } },
  { name: 'Travellers out of bounds (0)', payload: { ...VALID_ENQUIRY_PAYLOAD, travellers: 0 } },
  { name: 'Travellers out of bounds (99)', payload: { ...VALID_ENQUIRY_PAYLOAD, travellers: 99 } },
  { name: 'Invalid departureMode enum', payload: { ...VALID_ENQUIRY_PAYLOAD, departureMode: 'vip' } },
  { name: 'Invalid currency enum', payload: { ...VALID_ENQUIRY_PAYLOAD, currency: 'BTC' } },
  { name: 'Oversized notes (>1500 chars)', payload: { ...VALID_ENQUIRY_PAYLOAD, notes: 'x'.repeat(1501) } },
  { name: 'Unbounded cartItems (>12)', payload: { ...VALID_ENQUIRY_PAYLOAD, cartItems: Array(13).fill({ slug: 'x' }) } },
  { name: 'Non-map cart item element', payload: { ...VALID_ENQUIRY_PAYLOAD, cartItems: ['bad'] } },
  { name: 'Invalid referenceCode pattern', payload: { ...VALID_ENQUIRY_PAYLOAD, referenceCode: 'BAD' } },
];
