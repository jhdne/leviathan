import { triggerRestore } from './_db-wake.js';

let _client;
let _initialized = false;

export async function getSupabase() {
  if (_initialized) return _client;
  _initialized = true;

  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    '';

  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    '';

  if (!url || !key || url.includes('YOUR-PROJECT') || key.includes('your-')) {
    _client = null;
    return null;
  }

  const { createClient } = await import('@supabase/supabase-js');
  _client = createClient(url, key, {
    global: {
      fetch: async (fetchUrl, options) => {
        const res = await fetch(fetchUrl, options);
        if (!res.ok && res.status >= 500) triggerRestore();
        return res;
      },
    },
  });

  return _client;
}

export default getSupabase;
