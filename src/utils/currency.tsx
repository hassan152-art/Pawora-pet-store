import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

const STORAGE_KEY = 'pawora_currency';

// The store offers US dollars and British pounds; UK visitors start in pounds.
function detectCurrency(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
  } catch {
    // storage blocked
  }
  return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/London' ? 'GBP' : 'USD';
}

export function formatMoney(amount: number, currency: string): string {
  if (currency === 'USD') return `$${amount.toFixed(2)}`;
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
      .format(amount)
      // "$" alone would be ambiguous on orders saved in other dollar currencies.
      .replace('$', `${currency} `);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

interface CurrencyValue {
  currency: string;
  currencies: string[];
  setCurrency: (code: string) => void;
  /** Takes a US dollar amount (how prices are stored) and formats it for the visitor. */
  money: (usd: number) => string;
}

const CurrencyContext = createContext<CurrencyValue>({
  currency: 'USD',
  currencies: ['USD'],
  setCurrency: () => {},
  money: (usd) => formatMoney(usd, 'USD'),
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [wanted, setWanted] = useState(detectCurrency);
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1 });

  useEffect(() => {
    fetch('/api/rates')
      .then((r) => r.json())
      .then((data) => data?.rates && setRates(data.rates))
      .catch(() => {});
  }, []);

  const value = useMemo<CurrencyValue>(() => {
    const currency = rates[wanted] ? wanted : 'USD';
    return {
      currency,
      currencies: Object.keys(rates).sort(),
      setCurrency: (code) => {
        setWanted(code);
        try {
          window.localStorage.setItem(STORAGE_KEY, code);
        } catch {
          // storage blocked
        }
      },
      money: (usd) => formatMoney(usd * (rates[currency] || 1), currency),
    };
  }, [wanted, rates]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);

const names = new Intl.DisplayNames(['en'], { type: 'currency' });

export function CurrencySelect({ className = '' }: { className?: string }) {
  const { currency, currencies, setCurrency } = useCurrency();
  return (
    <label className={`relative inline-flex shrink-0 items-center ${className}`}>
      <span className="pointer-events-none flex items-center gap-1 text-xs font-bold">
        {currency}
        <ChevronDown className="h-3 w-3" />
      </span>
      <select
        aria-label="Currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="absolute inset-0 cursor-pointer text-base text-[#211528] opacity-0"
      >
        {currencies.map((code) => (
          <option key={code} value={code}>
            {code} · {names.of(code)}
          </option>
        ))}
      </select>
    </label>
  );
}
