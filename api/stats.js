import getSupabase from './_db-client.js';
import { getFallbackStats } from './_fallback-data.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const supabase = await getSupabase();
    if (supabase) {
      const [whalesR, txR, sigR, tokR] = await Promise.all([
        supabase.from('whales').select('id,balance_usd,chain'),
        supabase.from('transactions').select('amount_usd,action,block_time'),
        supabase.from('signals').select('id,severity,probability'),
        supabase.from('tokens').select('id,is_new'),
      ]);
      if (!whalesR.error && !txR.error && !sigR.error && !tokR.error) {
        const whales = whalesR.data || [];
        const txs = txR.data || [];
        const sigs = sigR.data || [];
        const toks = tokR.data || [];

        if (whales.length > 0 || toks.length > 0 || sigs.length > 0) {
          const trackedAum = whales.reduce((a, w) => a + Number(w.balance_usd || 0), 0);
          const buyVol = txs.filter(t => t.action === 'BUY').reduce((a, t) => a + Number(t.amount_usd || 0), 0);
          const sellVol = txs.filter(t => t.action === 'SELL').reduce((a, t) => a + Number(t.amount_usd || 0), 0);
          const chains = {};
          whales.forEach(w => { chains[w.chain] = (chains[w.chain] || 0) + 1; });

          res.setHeader('X-Data-Source', 'supabase');
          return res.status(200).json({
            trackedWhales: whales.length,
            trackedAum,
            buyVol,
            sellVol,
            netflow: buyVol - sellVol,
            totalTx: txs.length,
            activeSignals: sigs.length,
            criticalSignals: sigs.filter(s => s.severity === 'CRITICAL').length,
            avgProbability: sigs.length ? sigs.reduce((a, s) => a + Number(s.probability || 0), 0) / sigs.length : 0,
            newTokens: toks.filter(t => t.is_new).length,
            chainBreakdown: chains,
          });
        }
      }
    }
  } catch (err) {
    console.warn('Supabase stats fallback:', err?.message || err);
  }

  res.setHeader('X-Data-Source', 'fallback');
  return res.status(200).json(getFallbackStats());
}
