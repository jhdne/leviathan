# LEVIATHAN — Whale Intelligence Terminal

Full-stack architecture: **Vite + React + TypeScript + Tailwind CSS** frontend, **Vercel Serverless `/api`** backend, and **Supabase (Postgres)** database with built-in fallback data so it runs immediately on push.

## Deploy to Vercel (Full-Stack)

1. Push all files to the **root** of your GitHub repository (`main` or `master`).
2. Import the repository in **Vercel → Add New → Project** and click **Deploy** (works immediately even before adding database keys).
3. To connect live Postgres & high-volume ingestion:
   - Run `supabase/schema.sql` in Supabase SQL Editor.
   - Add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (and optional `INGEST_SECRET`) in **Vercel → Settings → Environment Variables**, then redeploy.
   - Use `POST /api/ingest` (`{ "table": "transactions", "rows": [...] }`) with `Authorization: Bearer <INGEST_SECRET>` to batch-upsert large on-chain datasets.

## Deploy to GitHub Pages

1. Push all files to the **root** of your GitHub repository (`main` or `master`).
2. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `.github/workflows/deploy.yml` builds and publishes `dist/` automatically.
