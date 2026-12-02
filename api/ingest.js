import getSupabase from './_db-client.js';

const ALLOWED_TABLES = {
  whales: 'address',
  tokens: 'address',
  transactions: 'tx_hash',
  signals: 'id',
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const secret = process.env.INGEST_SECRET || process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers?.authorization || '';
    if (auth !== `Bearer ${secret}`) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  const supabase = await getSupabase();
  if (!supabase) {
    return res.status(503).json({ error: 'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' });
  }

  try {
    const { table, rows } = req.body || {};
    const conflictKey = ALLOWED_TABLES[table];
    if (!conflictKey || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'Provide valid table (whales|tokens|transactions|signals) and non-empty rows array.' });
    }

    const batchSize = 500;
    let processed = 0;
    for (let i = 0; i < rows.length; i += batchSize) {
      const chunk = rows.slice(i, i + batchSize);
      const { error } = await supabase.from(table).upsert(chunk, { onConflict: conflictKey });
      if (error) throw error;
      processed += chunk.length;
    }

    return res.status(200).json({ ok: true, table, upserted: processed });
  } catch (err) {
    console.error('Ingest error:', err);
    return res.status(500).json({ error: err?.message || 'Ingest failed' });
  }
}
