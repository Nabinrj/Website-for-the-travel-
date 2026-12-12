import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { CurrencyCode, DepartureMode } from '../context/PreferencesContext';

export interface EnquiryCartSnapshot {
  slug: string;
  title: string;
  travellers: number;
  departureMode: DepartureMode;
}

export interface SubmitEnquiryInput {
  fullName: string;
  email: string;
  phone?: string;
  preferredDate?: string;
  packageSlug: string;
  packageTitle: string;
  departureMode: DepartureMode;
  travellers: number;
  currency: CurrencyCode;
  estimatedTotalDisplay: string;
  cartItems: EnquiryCartSnapshot[];
  notes?: string;
  topic?: string;
  source: 'enquiry-modal' | 'contact-page';
  consentAccepted: boolean;
}

export interface SavedEnquiryResult {
  referenceCode: string;
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `GWT-${year}-${suffix}`;
}

export async function submitEnquiry(
  input: SubmitEnquiryInput
): Promise<SavedEnquiryResult> {
  const referenceCode = generateReferenceCode();
  const cleanName = input.fullName.trim().slice(0, 100);
  const cleanEmail = input.email.trim().slice(0, 160);
  const cleanPhone = (input.phone || '').trim().slice(0, 40);
  const cleanDate = (input.preferredDate || '').trim().slice(0, 32);
  const cleanSlug = input.packageSlug.trim().slice(0, 100) || 'custom-itinerary';
  const cleanTitle = input.packageTitle.trim().slice(0, 140) || 'Custom Journey';
  const cleanTotal = input.estimatedTotalDisplay.trim().slice(0, 80) || 'On Request';
  const cleanNotes = (input.notes || '').trim().slice(0, 1500);
  const cleanTopic = (input.topic || '').trim().slice(0, 100);
  const travellers = Math.max(1, Math.min(30, Math.round(input.travellers)));

  const boundedCart = input.cartItems.slice(0, 12).map((item) => ({
    slug: item.slug.slice(0, 100),
    title: item.title.slice(0, 140),
    travellers: Math.max(1, Math.min(30, Math.round(item.travellers))),
    departureMode: item.departureMode === 'private' ? 'private' : 'shared',
  }));

  const payload: Record<string, unknown> = {
    referenceCode,
    fullName: cleanName,
    email: cleanEmail,
    packageSlug: cleanSlug,
    packageTitle: cleanTitle,
    departureMode: input.departureMode,
    travellers,
    currency: input.currency,
    estimatedTotalDisplay: cleanTotal,
    cartItems: boundedCart,
    source: input.source,
    consentAccepted: Boolean(input.consentAccepted),
    status: 'new',
    createdAt: serverTimestamp(),
  };

  if (cleanPhone) payload.phone = cleanPhone;
  if (cleanDate) payload.preferredDate = cleanDate;
  if (cleanNotes) payload.notes = cleanNotes;
  if (cleanTopic) payload.topic = cleanTopic;

  try {
    await setDoc(doc(db, 'enquiries', referenceCode), payload);
    return { referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${referenceCode}`);
  }
}
