import getSupabase from './_db-client.js';
import { getFallbackTokens, toggleFallbackWatch } from './_fallback-data.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const supabase = await getSupabase();

    if (req.method === 'GET') {
      if (supabase) {
        const { data, error } = await supabase
          .from('tokens')
          .select('*')
          .order('whale_netflow_24h', { ascending: false });
        if (!error && Array.isArray(data) && data.length > 0) {
          res.setHeader('X-Data-Source', 'supabase');
          return res.status(200).json(data);
        }
      }
      res.setHeader('X-Data-Source', 'fallback');
      return res.status(200).json(getFallbackTokens());
    }

    if (req.method === 'PUT') {
      const { id, watched } = req.body || {};
      if (id === undefined || id === null) return res.status(400).json({ error: 'Missing token id' });

      if (supabase) {
        const { data, error } = await supabase
          .from('tokens')
          .update({ watched: Boolean(watched) })
          .eq('id', id)
          .select()
          .single();
        if (!error && data) {
          res.setHeader('X-Data-Source', 'supabase');
          return res.status(200).json(data);
        }
      }

      const updated = toggleFallbackWatch(id, watched);
      if (!updated) return res.status(404).json({ error: 'Token not found' });
      res.setHeader('X-Data-Source', 'fallback');
      return res.status(200).json(updated);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.warn('API tokens fallback:', err?.message || err);
    if (req.method === 'GET') {
      res.setHeader('X-Data-Source', 'fallback');
      return res.status(200).json(getFallbackTokens());
    }
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
