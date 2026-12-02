import {
  getWhalesData,
  getTokensData,
  getTransactionsData,
  getSignalsData,
  getStatsData,
  setTokenWatched,
} from './data';

export type Whale = {
  id: number;
  address: string;
  label: string;
  chain: string;
  tier: string;
  balance_usd: number;
  win_rate: number;
  pnl_30d: number;
  realized_pnl: number;
  tx_count: number;
  avg_hold_days: number;
  tags: string[];
};

export type Token = {
  id: number;
  symbol: string;
  name: string;
  chain: string;
  address: string;
  price: number;
  market_cap: number;
  liquidity_usd: number;
  volume_24h: number;
  change_24h: number;
  age_days: number;
  is_new: boolean;
  watched: boolean;
  whale_netflow_24h: number;
  whale_holders: number;
};

export type Tx = {
  id: number;
  whale_id: number;
  token_id: number;
  action: 'BUY' | 'SELL' | 'TRANSFER';
  amount_usd: number;
  amount_tokens: number;
  tx_hash: string;
  block_time: string;
  chain: string;
  whales?: { id: number; label: string; tier: string; chain: string; address: string };
  tokens?: { id: number; symbol: string; name: string; chain: string; is_new: boolean };
};

export type SignalFactors = {
  confluence: number;
  whale_quality: number;
  timing: number;
  liquidity: number;
  momentum: number;
  risk: number;
};

export type Signal = {
  id: number;
  type: 'CLUSTER' | 'NEW_TOKEN_INTERACTION';
  token_id: number;
  direction: 'ACCUMULATION' | 'DISTRIBUTION';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  whale_count: number;
  total_volume_usd: number;
  probability: number;
  factors: SignalFactors;
  whale_ids: number[];
  title: string;
  detail: string;
  thesis: string;
  window_mins: number;
  detected_at: string;
  tokens?: Partial<Token>;
};

export type Stats = {
  trackedWhales: number;
  trackedAum: number;
  buyVol: number;
  sellVol: number;
  netflow: number;
  totalTx: number;
  activeSignals: number;
  criticalSignals: number;
  avgProbability: number;
  newTokens: number;
  chainBreakdown: Record<string, number>;
};

async function fetchJsonOrFallback<T>(url: string, fallback: () => T): Promise<T> {
  try {
    const res = await fetch(url);
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      return fallback();
    }
    return (await res.json()) as T;
  } catch {
    return fallback();
  }
}

export const api = {
  whales: () => fetchJsonOrFallback<Whale[]>('/api/whales', getWhalesData),
  tokens: () => fetchJsonOrFallback<Token[]>('/api/tokens', getTokensData),
  transactions: (limit = 60) => fetchJsonOrFallback<Tx[]>(`/api/transactions?limit=${limit}`, () => getTransactionsData(limit)),
  signals: () => fetchJsonOrFallback<Signal[]>('/api/signals', getSignalsData),
  stats: () => fetchJsonOrFallback<Stats>('/api/stats', getStatsData),
  toggleWatch: async (id: number, watched: boolean) => {
    const local = setTokenWatched(id, watched);
    try {
      const res = await fetch('/api/tokens', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, watched }),
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        return (await res.json()) as Token;
      }
    } catch {
      // fallback to localStorage persistence when /api is unavailable (e.g. GitHub Pages)
    }
    return local;
  },
};

// ---- formatters ----
export function fmtUSD(n: number, compact = true): string {
  const v = Number(n) || 0;
  const neg = v < 0;
  const abs = Math.abs(v);
  let s: string;
  if (!compact) s = abs.toLocaleString('en-US', { maximumFractionDigits: 0 });
  else if (abs >= 1e9) s = (abs / 1e9).toFixed(2) + 'B';
  else if (abs >= 1e6) s = (abs / 1e6).toFixed(2) + 'M';
  else if (abs >= 1e3) s = (abs / 1e3).toFixed(1) + 'K';
  else s = abs.toFixed(0);
  return `${neg ? '-' : ''}$${s}`;
}

export function fmtPrice(n: number): string {
  const v = Number(n) || 0;
  if (v >= 1000) return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (v >= 1) return '$' + v.toFixed(2);
  if (v >= 0.01) return '$' + v.toFixed(4);
  return '$' + v.toPrecision(3);
}

export function fmtPct(n: number): string {
  const v = Number(n) || 0;
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
}

export function shortAddr(a: string): string {
  if (!a) return '';
  return a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a;
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
