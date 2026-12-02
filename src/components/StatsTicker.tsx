import type { Stats, Token } from '../lib/api';
import { fmtUSD, fmtPct } from '../lib/api';
import { useI18n } from '../lib/i18n';

export default function StatsTicker({ stats, tokens }: { stats: Stats | null; tokens: Token[] }) {
  const { t } = useI18n();
  const items: { k: string; v: string; cls?: string }[] = [];
  if (stats) {
    items.push({ k: t('stat.aum'), v: fmtUSD(stats.trackedAum) });
    items.push({ k: t('nav.whales'), v: String(stats.trackedWhales) });
    items.push({ k: t('stat.netflow'), v: fmtUSD(stats.netflow), cls: stats.netflow >= 0 ? 'text-up' : 'text-down' });
    items.push({ k: t('stat.buy'), v: fmtUSD(stats.buyVol), cls: 'text-up' });
    items.push({ k: t('stat.sell'), v: fmtUSD(stats.sellVol), cls: 'text-down' });
    items.push({ k: t('stat.signals'), v: String(stats.activeSignals), cls: 'text-gold' });
    items.push({ k: t('stat.signals.sub').toUpperCase(), v: String(stats.criticalSignals), cls: 'text-down' });
  }
  tokens.slice(0, 10).forEach(tok => {
    items.push({ k: `${tok.chain}:${tok.symbol}`, v: `${fmtPct(tok.change_24h)}`, cls: tok.change_24h >= 0 ? 'text-up' : 'text-down' });
  });
  const row = (
    <div className="inline-flex items-center">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center px-5 text-[12px]">
          <span className="text-faint tracking-wider mr-2">{it.k}</span>
          <span className={`font-semibold ${it.cls || 'text-ink'}`}>{it.v}</span>
          <span className="text-line2 ml-5">│</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="border-y hair bg-panel/70 overflow-hidden relative">
      <div className="ticker-track py-2">{row}{row}</div>
    </div>
  );
}
