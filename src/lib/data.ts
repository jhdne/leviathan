import type { Whale, Token, Tx, Signal, Stats } from './api';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();

const WATCH_STORAGE_KEY = 'lev_watched_tokens';

function loadWatchOverrides(): Record<number, boolean> {
  try {
    const raw = localStorage.getItem(WATCH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveWatchOverrides(map: Record<number, boolean>) {
  try {
    localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export const WHALES_DATA: Whale[] = [
  {
    id: 1,
    address: '0x28c6c06298d514db089934071355e5743bf21d60',
    label: 'Wintermute Institutional',
    chain: 'ETH',
    tier: 'INSTITUTIONAL',
    balance_usd: 942000000,
    win_rate: 79,
    pnl_30d: 48200000,
    realized_pnl: 315000000,
    tx_count: 14820,
    avg_hold_days: 18,
    tags: ['market-maker', 'OTC', 'L2'],
  },
  {
    id: 2,
    address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
    label: 'Solana Alpha Desk',
    chain: 'SOL',
    tier: 'ALPHA',
    balance_usd: 218000000,
    win_rate: 84,
    pnl_30d: 31400000,
    realized_pnl: 142000000,
    tx_count: 6420,
    avg_hold_days: 7,
    tags: ['solana-memes', 'momentum', 'fast-rotator'],
  },
  {
    id: 3,
    address: '0xae2fc483527b8ef99eb5d9b44875f005ba1fae13',
    label: 'Meridian Quant Prime',
    chain: 'ETH',
    tier: 'INSTITUTIONAL',
    balance_usd: 685000000,
    win_rate: 76,
    pnl_30d: 27900000,
    realized_pnl: 264000000,
    tx_count: 9310,
    avg_hold_days: 24,
    tags: ['quant', 'arbitrage', 'early-DeFi'],
  },
  {
    id: 4,
    address: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d503',
    label: 'Cobalt Base Syndicate',
    chain: 'BASE',
    tier: 'ALPHA',
    balance_usd: 146000000,
    win_rate: 81,
    pnl_30d: 19600000,
    realized_pnl: 88500000,
    tx_count: 4180,
    avg_hold_days: 11,
    tags: ['base-ecosystem', 'AI-tokens', 'narrative-trader'],
  },
  {
    id: 5,
    address: '0x9b9647431632af44be02ddd22477ed94d14aacaa',
    label: 'SmartMoneyX404',
    chain: 'ETH',
    tier: 'SMART',
    balance_usd: 64500000,
    win_rate: 73,
    pnl_30d: 11800000,
    realized_pnl: 49200000,
    tx_count: 3250,
    avg_hold_days: 14,
    tags: ['RWA', 'DeFi-native', 'swing'],
  },
  {
    id: 6,
    address: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
    label: 'Helios Flow Partners',
    chain: 'SOL',
    tier: 'ALPHA',
    balance_usd: 174000000,
    win_rate: 77,
    pnl_30d: 15200000,
    realized_pnl: 96000000,
    tx_count: 5890,
    avg_hold_days: 9,
    tags: ['launchpad', 'sniper', 'solana-memes'],
  },
  {
    id: 7,
    address: '0x8894e0a0c962cb723c1976a4421c95949be2d4e3',
    label: 'Cumberland BNB Node',
    chain: 'BNB',
    tier: 'INSTITUTIONAL',
    balance_usd: 412000000,
    win_rate: 71,
    pnl_30d: 9400000,
    realized_pnl: 185000000,
    tx_count: 7740,
    avg_hold_days: 29,
    tags: ['bnb-ecosystem', 'liquidity-provider', 'yield'],
  },
  {
    id: 8,
    address: '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be',
    label: 'Aether Venue Flow',
    chain: 'ROBINHOOD',
    tier: 'SMART',
    balance_usd: 52000000,
    win_rate: 69,
    pnl_30d: 6100000,
    realized_pnl: 31800000,
    tx_count: 1940,
    avg_hold_days: 21,
    tags: ['macro', 'swing', 'OTC'],
  },
  {
    id: 9,
    address: '0x71c7656ec7ab88b098defb751b7401b5f6d8976f',
    label: 'Obsidian Systematic',
    chain: 'BASE',
    tier: 'SMART',
    balance_usd: 38900000,
    win_rate: 74,
    pnl_30d: 4850000,
    realized_pnl: 22400000,
    tx_count: 2810,
    avg_hold_days: 12,
    tags: ['base-ecosystem', 'perp-trader', 'MEV'],
  },
  {
    id: 10,
    address: '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1',
    label: 'DeFiGod777',
    chain: 'SOL',
    tier: 'EMERGING',
    balance_usd: 14800000,
    win_rate: 66,
    pnl_30d: 2950000,
    realized_pnl: 9800000,
    tx_count: 1120,
    avg_hold_days: 5,
    tags: ['sniper', 'AI-tokens', 'memes'],
  },
  {
    id: 11,
    address: '0x1db92e2eebc8e0c075a02bea49a2935bcd2dfcf4',
    label: 'Pelham Digital Fund',
    chain: 'ETH',
    tier: 'ALPHA',
    balance_usd: 193000000,
    win_rate: 75,
    pnl_30d: -3200000,
    realized_pnl: 112000000,
    tx_count: 4670,
    avg_hold_days: 34,
    tags: ['long-term', 'L2', 'RWA'],
  },
  {
    id: 12,
    address: '0x6cc5f688a315f3dc28a7781717a9a798a59fda7b',
    label: 'Vanta Capital',
    chain: 'BNB',
    tier: 'SMART',
    balance_usd: 47200000,
    win_rate: 68,
    pnl_30d: 3750000,
    realized_pnl: 27900000,
    tx_count: 2390,
    avg_hold_days: 16,
    tags: ['bnb-ecosystem', 'yield', 'DeFi-native'],
  },
];

const BASE_TOKENS: Token[] = [
  {
    id: 1,
    symbol: 'AERO',
    name: 'Aerodrome Finance',
    chain: 'BASE',
    address: '0x940181a94a35a4569e4529a3cdfb74e38fd98631',
    price: 1.84,
    market_cap: 1240000000,
    liquidity_usd: 94500000,
    volume_24h: 186000000,
    change_24h: 14.82,
    age_days: 320,
    is_new: false,
    watched: true,
    whale_netflow_24h: 18400000,
    whale_holders: 42,
  },
  {
    id: 2,
    symbol: 'MORPHO',
    name: 'Morpho Protocol',
    chain: 'ETH',
    address: '0x58d97b57bb95320f9a05dc918aef65434969c2b2',
    price: 3.42,
    market_cap: 890000000,
    liquidity_usd: 62000000,
    volume_24h: 112000000,
    change_24h: 9.45,
    age_days: 18,
    is_new: true,
    watched: true,
    whale_netflow_24h: 14900000,
    whale_holders: 31,
  },
  {
    id: 3,
    symbol: 'JUP',
    name: 'Jupiter Exchange',
    chain: 'SOL',
    address: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    price: 1.29,
    market_cap: 1740000000,
    liquidity_usd: 118000000,
    volume_24h: 241000000,
    change_24h: 6.74,
    age_days: 280,
    is_new: false,
    watched: true,
    whale_netflow_24h: 11600000,
    whale_holders: 58,
  },
  {
    id: 4,
    symbol: 'VIRTUAL',
    name: 'Virtuals Protocol',
    chain: 'BASE',
    address: '0x0b3e328455c4059eeb9e3f84b5543f74e24e7e1b',
    price: 2.76,
    market_cap: 1790000000,
    liquidity_usd: 54000000,
    volume_24h: 295000000,
    change_24h: 22.15,
    age_days: 12,
    is_new: true,
    watched: false,
    whale_netflow_24h: 9850000,
    whale_holders: 27,
  },
  {
    id: 5,
    symbol: 'ONDO',
    name: 'Ondo Finance',
    chain: 'ETH',
    address: '0xfaba6f8e4a5e8ab82f62fe7c39859fa577269be3',
    price: 1.63,
    market_cap: 2340000000,
    liquidity_usd: 87000000,
    volume_24h: 164000000,
    change_24h: 4.18,
    age_days: 290,
    is_new: false,
    watched: true,
    whale_netflow_24h: 7200000,
    whale_holders: 49,
  },
  {
    id: 6,
    symbol: 'RAY',
    name: 'Raydium',
    chain: 'SOL',
    address: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R',
    price: 5.18,
    market_cap: 1510000000,
    liquidity_usd: 142000000,
    volume_24h: 208000000,
    change_24h: -2.35,
    age_days: 900,
    is_new: false,
    watched: false,
    whale_netflow_24h: -4300000,
    whale_holders: 36,
  },
  {
    id: 7,
    symbol: 'SYNX',
    name: 'Synapse AI Core',
    chain: 'SOL',
    address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    price: 0.412,
    market_cap: 82000000,
    liquidity_usd: 8900000,
    volume_24h: 34500000,
    change_24h: 38.4,
    age_days: 4,
    is_new: true,
    watched: true,
    whale_netflow_24h: 5400000,
    whale_holders: 19,
  },
  {
    id: 8,
    symbol: 'CAKE',
    name: 'PancakeSwap',
    chain: 'BNB',
    address: '0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82',
    price: 2.91,
    market_cap: 840000000,
    liquidity_usd: 126000000,
    volume_24h: 97000000,
    change_24h: -4.12,
    age_days: 1200,
    is_new: false,
    watched: false,
    whale_netflow_24h: -6100000,
    whale_holders: 24,
  },
];

const RAW_TRANSACTIONS: Omit<Tx, 'whales' | 'tokens'>[] = [
  { id: 101, whale_id: 1, token_id: 2, action: 'BUY', amount_usd: 4850000, amount_tokens: 1418128, tx_hash: '0x91a8f3d2e1b4c567890abcdef1234567890abcd1', block_time: minsAgo(3), chain: 'ETH' },
  { id: 102, whale_id: 4, token_id: 1, action: 'BUY', amount_usd: 3620000, amount_tokens: 1967391, tx_hash: '0x82b7e4c1d2a3f567890abcdef1234567890abcd2', block_time: minsAgo(7), chain: 'BASE' },
  { id: 103, whale_id: 2, token_id: 7, action: 'BUY', amount_usd: 2150000, amount_tokens: 5218446, tx_hash: '4xKp9mN2qR8vL1zW7yT3cB6hJ5dF8gS2aP9nQ', block_time: minsAgo(11), chain: 'SOL' },
  { id: 104, whale_id: 3, token_id: 2, action: 'BUY', amount_usd: 3940000, amount_tokens: 1152046, tx_hash: '0x73c6d5b2e3f4a567890abcdef1234567890abcd3', block_time: minsAgo(16), chain: 'ETH' },
  { id: 105, whale_id: 6, token_id: 3, action: 'BUY', amount_usd: 2890000, amount_tokens: 2240310, tx_hash: '5yLq8nM3rS9wM2aX8zU4dC7jK6eG9hT3bQ0oR', block_time: minsAgo(22), chain: 'SOL' },
  { id: 106, whale_id: 7, token_id: 8, action: 'SELL', amount_usd: 3410000, amount_tokens: 1171821, tx_hash: '0x64d5c6a3f4e5b567890abcdef1234567890abcd4', block_time: minsAgo(29), chain: 'BNB' },
  { id: 107, whale_id: 9, token_id: 4, action: 'BUY', amount_usd: 1980000, amount_tokens: 717391, tx_hash: '0x55e4b794a5d6c567890abcdef1234567890abcd5', block_time: minsAgo(35), chain: 'BASE' },
  { id: 108, whale_id: 5, token_id: 5, action: 'BUY', amount_usd: 2740000, amount_tokens: 1680981, tx_hash: '0x46f3a885b6c7d567890abcdef1234567890abcd6', block_time: minsAgo(44), chain: 'ETH' },
  { id: 109, whale_id: 10, token_id: 7, action: 'BUY', amount_usd: 1120000, amount_tokens: 2718446, tx_hash: '6zMr7oN4sT0xN3bY9aV5eD8kL7fH0iU4cR1pS', block_time: minsAgo(53), chain: 'SOL' },
  { id: 110, whale_id: 11, token_id: 6, action: 'SELL', amount_usd: 2630000, amount_tokens: 507722, tx_hash: '0x37a29976c7b8e567890abcdef1234567890abcd7', block_time: hoursAgo(1.5), chain: 'SOL' },
  { id: 111, whale_id: 8, token_id: 5, action: 'TRANSFER', amount_usd: 1850000, amount_tokens: 1134969, tx_hash: '0x28b18a67d8a9f567890abcdef1234567890abcd8', block_time: hoursAgo(2.2), chain: 'ROBINHOOD' },
  { id: 112, whale_id: 12, token_id: 8, action: 'SELL', amount_usd: 1940000, amount_tokens: 666666, tx_hash: '0x19c07b58e9b0a567890abcdef1234567890abcd9', block_time: hoursAgo(3.1), chain: 'BNB' },
];

const RAW_SIGNALS: Omit<Signal, 'tokens'>[] = [
  {
    id: 1,
    type: 'CLUSTER',
    token_id: 2,
    direction: 'ACCUMULATION',
    severity: 'CRITICAL',
    whale_count: 5,
    total_volume_usd: 14900000,
    probability: 0.84,
    factors: { confluence: 91, whale_quality: 88, timing: 82, liquidity: 79, momentum: 85, risk: 74 },
    whale_ids: [1, 3, 5, 11],
    title: '5 Tier-1 ETH desks accumulating MORPHO inside 45m window',
    detail: 'Multiple institutional and alpha wallets executed coordinated spot accumulation across Uniswap V3 and CowSwap with minimal slippage.',
    thesis: 'Synchronized institutional inflow into newly listed lending liquidity layer; order-book depth absorbs size without distribution.',
    window_mins: 45,
    detected_at: minsAgo(18),
  },
  {
    id: 2,
    type: 'NEW_TOKEN_INTERACTION',
    token_id: 7,
    direction: 'ACCUMULATION',
    severity: 'CRITICAL',
    whale_count: 4,
    total_volume_usd: 5400000,
    probability: 0.78,
    factors: { confluence: 84, whale_quality: 82, timing: 88, liquidity: 61, momentum: 92, risk: 58 },
    whale_ids: [2, 6, 10],
    title: 'Early smart-money cluster entering 4-day-old SYNX on Solana',
    detail: 'High-win-rate Solana alpha desks initiated first-time positions within 6 hours of liquidity pool expansion.',
    thesis: 'Fresh deployment attracting repeat high-hit-rate wallets; monitor LP lock ratio and early profit-taking velocity.',
    window_mins: 60,
    detected_at: minsAgo(32),
  },
  {
    id: 3,
    type: 'CLUSTER',
    token_id: 1,
    direction: 'ACCUMULATION',
    severity: 'HIGH',
    whale_count: 4,
    total_volume_usd: 18400000,
    probability: 0.73,
    factors: { confluence: 79, whale_quality: 77, timing: 71, liquidity: 84, momentum: 76, risk: 72 },
    whale_ids: [4, 9],
    title: 'Base ecosystem whales scaling AERO spot & veAERO locks',
    detail: 'Sustained multi-wallet inflows into Base DEX liquidity leader ahead of weekly epoch emissions.',
    thesis: 'Strong structural liquidity and consistent net accumulation from Base-native funds.',
    window_mins: 90,
    detected_at: hoursAgo(2),
  },
  {
    id: 4,
    type: 'NEW_TOKEN_INTERACTION',
    token_id: 4,
    direction: 'ACCUMULATION',
    severity: 'HIGH',
    whale_count: 3,
    total_volume_usd: 9850000,
    probability: 0.69,
    factors: { confluence: 74, whale_quality: 75, timing: 72, liquidity: 68, momentum: 81, risk: 63 },
    whale_ids: [4, 9],
    title: 'VIRTUAL attracting fresh Base alpha capital on breakout',
    detail: 'Three tracked Base wallets added size following 24h volume surge above $250M.',
    thesis: 'Momentum-backed accumulation; watch for mean-reversion risk after +22% daily expansion.',
    window_mins: 120,
    detected_at: hoursAgo(3.5),
  },
  {
    id: 5,
    type: 'CLUSTER',
    token_id: 8,
    direction: 'DISTRIBUTION',
    severity: 'MEDIUM',
    whale_count: 3,
    total_volume_usd: 6100000,
    probability: 0.61,
    factors: { confluence: 66, whale_quality: 69, timing: 60, liquidity: 78, momentum: 48, risk: 64 },
    whale_ids: [7, 12],
    title: 'BNB institutional wallets trimming CAKE into CEX deposits',
    detail: 'Coordinated outbound transfers and spot reductions observed from long-standing BNB Chain wallets.',
    thesis: 'Moderate distribution pressure; liquidity depth remains high so downside impact is buffered.',
    window_mins: 180,
    detected_at: daysAgo(1),
  },
];

export function getWhalesData(): Whale[] {
  return [...WHALES_DATA].sort((a, b) => b.pnl_30d - a.pnl_30d);
}

export function getTokensData(): Token[] {
  const overrides = loadWatchOverrides();
  return BASE_TOKENS
    .map((t) => (t.id in overrides ? { ...t, watched: overrides[t.id] } : { ...t }))
    .sort((a, b) => b.whale_netflow_24h - a.whale_netflow_24h);
}

export function setTokenWatched(id: number, watched: boolean): Token {
  const overrides = loadWatchOverrides();
  overrides[id] = watched;
  saveWatchOverrides(overrides);
  const found = BASE_TOKENS.find((t) => t.id === id);
  return found ? { ...found, watched } : BASE_TOKENS[0];
}

export function getTransactionsData(limit = 60): Tx[] {
  const whaleMap = new Map(WHALES_DATA.map((w) => [w.id, w]));
  const tokenMap = new Map(getTokensData().map((t) => [t.id, t]));
  return RAW_TRANSACTIONS.slice(0, limit).map((tx) => {
    const w = whaleMap.get(tx.whale_id);
    const t = tokenMap.get(tx.token_id);
    return {
      ...tx,
      whales: w ? { id: w.id, label: w.label, tier: w.tier, chain: w.chain, address: w.address } : undefined,
      tokens: t ? { id: t.id, symbol: t.symbol, name: t.name, chain: t.chain, is_new: t.is_new } : undefined,
    };
  });
}

export function getSignalsData(): Signal[] {
  const tokenMap = new Map(getTokensData().map((t) => [t.id, t]));
  return [...RAW_SIGNALS]
    .sort((a, b) => b.probability - a.probability)
    .map((s) => {
      const t = tokenMap.get(s.token_id);
      return {
        ...s,
        tokens: t
          ? {
              id: t.id,
              symbol: t.symbol,
              name: t.name,
              chain: t.chain,
              price: t.price,
              market_cap: t.market_cap,
              liquidity_usd: t.liquidity_usd,
              age_days: t.age_days,
              is_new: t.is_new,
              change_24h: t.change_24h,
            }
          : undefined,
      };
    });
}

export function getStatsData(): Stats {
  const whales = WHALES_DATA;
  const txs = RAW_TRANSACTIONS;
  const sigs = RAW_SIGNALS;
  const toks = getTokensData();

  const trackedAum = whales.reduce((a, w) => a + Number(w.balance_usd || 0), 0);
  const buyVol = txs.filter((t) => t.action === 'BUY').reduce((a, t) => a + Number(t.amount_usd || 0), 0);
  const sellVol = txs.filter((t) => t.action === 'SELL').reduce((a, t) => a + Number(t.amount_usd || 0), 0);
  const netflow = buyVol - sellVol;
  const criticalSignals = sigs.filter((s) => s.severity === 'CRITICAL').length;
  const avgProbability = sigs.length ? sigs.reduce((a, s) => a + Number(s.probability || 0), 0) / sigs.length : 0;
  const chainBreakdown: Record<string, number> = {};
  whales.forEach((w) => {
    chainBreakdown[w.chain] = (chainBreakdown[w.chain] || 0) + 1;
  });

  return {
    trackedWhales: whales.length,
    trackedAum,
    buyVol,
    sellVol,
    netflow,
    totalTx: txs.length,
    activeSignals: sigs.length,
    criticalSignals,
    avgProbability,
    newTokens: toks.filter((t) => t.is_new).length,
    chainBreakdown,
  };
}
