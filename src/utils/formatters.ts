import type { SyntheticEvent } from 'react';

export const WHATSAPP_NUMBER = '9779851044634';
export const WHATSAPP_DISPLAY = '+977 9851044634';

export function formatNumberWithCommas(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPrice(priceUsd: number): string {
  if (!priceUsd || priceUsd <= 0) {
    return 'Price on request';
  }
  return `From US$ ${formatNumberWithCommas(priceUsd)} per person`;
}

export function formatPriceCompact(priceUsd: number): string {
  if (!priceUsd || priceUsd <= 0) {
    return 'On Request';
  }
  return `US$ ${formatNumberWithCommas(priceUsd)}`;
}

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function handleImageFallback(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget;
  img.dataset.fallback = 'true';
  img.style.opacity = '0';
}
