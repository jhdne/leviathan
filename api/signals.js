import getSupabase from './_db-client.js';
import { getEnrichedSignals } from './_fallback-data.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('signals')
        .select('*, tokens(id,symbol,name,chain,price,market_cap,liquidity_usd,age_days,is_new,change_24h)')
        .order('probability', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        res.setHeader('X-Data-Source', 'supabase');
        return res.status(200).json(data);
      }
    }
  } catch (err) {
    console.warn('Supabase signals fallback:', err?.message || err);
  }

  res.setHeader('X-Data-Source', 'fallback');
  return res.status(200).json(getEnrichedSignals());
}
