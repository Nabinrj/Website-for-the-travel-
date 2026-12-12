import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { formatNumberWithCommas } from '../utils/formatters';

export type CurrencyCode = 'USD' | 'NPR' | 'EUR';
export type DepartureMode = 'shared' | 'private';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: 'US$', rateFromUsd: 1, label: 'US Dollar' },
  NPR: { code: 'NPR', symbol: 'NPR', rateFromUsd: 136, label: 'Nepalese Rupee' },
  EUR: { code: 'EUR', symbol: '€', rateFromUsd: 0.92, label: 'Euro' },
};

const STORAGE_KEY = 'galaxy_world_currency_v1';

export function calculateAdjustedPerPersonUsd(
  basePriceUsd: number,
  travellers: number,
  departureMode: DepartureMode
): number {
  if (!basePriceUsd || basePriceUsd <= 0) {
    return 0;
  }
  const pax = Math.max(1, Math.min(30, travellers));

  if (departureMode === 'private') {
    if (pax === 1) return Math.round(basePriceUsd * 1.25);
    if (pax <= 3) return Math.round(basePriceUsd * 1.15);
    if (pax <= 5) return Math.round(basePriceUsd * 1.05);
    return basePriceUsd;
  }

  // Shared / Join-in departure
  if (pax === 1) return Math.round(basePriceUsd * 1.12);
  if (pax >= 6) return Math.round(basePriceUsd * 0.92);
  return basePriceUsd;
}

export function convertUsdAmount(amountUsd: number, currency: CurrencyCode): number {
  if (!amountUsd || amountUsd <= 0) return 0;
  const raw = amountUsd * CURRENCIES[currency].rateFromUsd;
  if (currency === 'NPR') {
    return Math.round(raw / 100) * 100;
  }
  return Math.round(raw);
}

export function formatMoneyFromUsd(
  amountUsd: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; perPerson?: boolean; prefixFrom?: boolean }
): string {
  if (!amountUsd || amountUsd <= 0) {
    return options?.compact ? 'On Request' : 'Price on request';
  }
  const cfg = CURRENCIES[currency];
  const converted = convertUsdAmount(amountUsd, currency);
  const formatted = `${cfg.symbol} ${formatNumberWithCommas(converted)}`;

  if (options?.compact) {
    return formatted;
  }

  const prefix = options?.prefixFrom ? 'From ' : '';
  const suffix = options?.perPerson ? ' per person' : '';
  return `${prefix}${formatted}${suffix}`;
}

interface PreferencesContextValue {
  currency: CurrencyCode;
  currencyConfig: CurrencyConfig;
  setCurrency: (next: CurrencyCode) => void;
  formatPerPerson: (priceUsd: number, compact?: boolean) => string;
  formatTotal: (totalUsd: number) => string;
  isIndicativeCurrency: boolean;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readInitialCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'USD' || saved === 'NPR' || saved === 'EUR') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'USD';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>(() => readInitialCurrency());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  const currencyConfig = CURRENCIES[currency];

  const formatPerPerson = (priceUsd: number, compact = false) =>
    formatMoneyFromUsd(priceUsd, currency, {
      compact,
      prefixFrom: !compact,
      perPerson: !compact,
    });

  const formatTotal = (totalUsd: number) =>
    formatMoneyFromUsd(totalUsd, currency, { compact: true });

  return (
    <PreferencesContext.Provider
      value={{
        currency,
        currencyConfig,
        setCurrency,
        formatPerPerson,
        formatTotal,
        isIndicativeCurrency: currency !== 'USD',
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}
