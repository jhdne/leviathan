import getSupabase from './_db-client.js';
import { getEnrichedTransactions } from './_fallback-data.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const limit = Math.min(Math.max(parseInt(req.query?.limit, 10) || 60, 1), 200);

  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('transactions')
        .select('*, whales(id,label,tier,chain,address), tokens(id,symbol,name,chain,is_new)')
        .order('block_time', { ascending: false })
        .limit(limit);
      if (!error && Array.isArray(data) && data.length > 0) {
        res.setHeader('X-Data-Source', 'supabase');
        return res.status(200).json(data);
      }
    }
  } catch (err) {
    console.warn('Supabase transactions fallback:', err?.message || err);
  }

  res.setHeader('X-Data-Source', 'fallback');
  return res.status(200).json(getEnrichedTransactions(limit));
}
