import type { ExchangeRates } from '../src/types/store';

// The store sells in US dollars and British pounds. Free, keyless rates. Terms ask for a visible credit link.
const RATES_URL = process.env.RATES_URL || 'https://open.er-api.com/v6/latest/USD';
const TTL_MS = 1000 * 60 * 60 * 6;

let cache: { at: number; data: ExchangeRates } | null = null;

export async function getRates(): Promise<ExchangeRates> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  try {
    const res = await fetch(RATES_URL, { signal: AbortSignal.timeout(4000) });
    const body = (await res.json()) as { rates?: Record<string, number> };
    if (!res.ok || !body.rates?.GBP) throw new Error('Bad rates response');
    cache = { at: Date.now(), data: { base: 'USD', rates: { USD: 1, GBP: body.rates.GBP } } };
    return cache.data;
  } catch {
    // Serve stale rates if we have them, otherwise US dollars only.
    return cache?.data ?? { base: 'USD', rates: { USD: 1 } };
  }
}
