import { CURRENCIES, usePreferences, type CurrencyCode } from '../context/PreferencesContext';

interface CurrencySwitcherProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
}

const ORDER: CurrencyCode[] = ['USD', 'NPR', 'EUR'];

export default function CurrencySwitcher({
  tone = 'light',
  compact = false,
}: CurrencySwitcherProps) {
  const { currency, setCurrency } = usePreferences();

  return (
    <div
      role="group"
      aria-label="Select display currency"
      className={`inline-flex items-center p-0.5 rounded-full border shrink-0 ${
        tone === 'dark'
          ? 'border-white/20 bg-white/10'
          : 'border-divider-subtle bg-white/75'
      }`}
    >
      {ORDER.map((code) => {
        const active = currency === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            aria-pressed={active}
            title={`Display tariffs in ${CURRENCIES[code].label}`}
            className={`${
              compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1 text-[11px]'
            } rounded-full font-mono font-medium transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-brand-green text-white shadow-xs'
                : tone === 'dark'
                ? 'text-canvas/80 hover:text-white'
                : 'text-body hover:text-ink'
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
