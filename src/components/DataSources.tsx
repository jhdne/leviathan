import { DATA_SOURCES } from '../lib/translations';
import { useI18n } from '../lib/i18n';
import { Database, KeyRound, Activity } from 'lucide-react';

const tierColor: Record<string, string> = {
  FREE: 'text-up border-up/40 bg-up/10',
  'NO-KEY': 'text-cyan border-cyan/40 bg-cyan/10',
  'FREE QUOTA': 'text-gold border-gold/40 bg-gold/10',
};

export default function DataSources() {
  const { t, lang } = useI18n();
  const healthy = DATA_SOURCES.filter((s) => s.health === 'OK').length;
  const avgUptime = (DATA_SOURCES.reduce((a, s) => a + s.uptime, 0) / DATA_SOURCES.length).toFixed(2);
  const avgLatency = Math.round(DATA_SOURCES.reduce((a, s) => a + s.latency, 0) / DATA_SOURCES.length);

  return (
    <div className="panel rounded-sm">
      <header className="flex items-center gap-2 px-3.5 h-10 border-b hair">
        <Database size={14} className="text-gold" />
        <h3 className="text-[11px] tracking-[0.18em] text-dim font-semibold">{t('panel.sources')}</h3>
        <span className="ml-auto text-[10px] text-faint">{DATA_SOURCES.length} {t('src.feeds')}</span>
      </header>
      <div className="p-3.5">
        <p className="text-[11px] text-dim leading-relaxed mb-3">{t('src.intro')}</p>

        {/* quality monitor summary */}
        <div className="flex items-center gap-2 mb-2">
          <Activity size={12} className="text-up" />
          <span className="text-[10px] tracking-[0.18em] text-dim font-semibold">{t('src.monitor')}</span>
        </div>
        <div className="grid grid-cols-3 gap-px bg-line rounded-sm overflow-hidden border hair mb-4">
          <div className="bg-panel px-4 py-3">
            <div className="text-[10px] text-faint tracking-wider">{t('src.healthy')}</div>
            <div className="font-display font-extrabold text-xl mt-1 text-up tnum">{healthy}/{DATA_SOURCES.length}</div>
          </div>
          <div className="bg-panel px-4 py-3">
            <div className="text-[10px] text-faint tracking-wider">{t('src.avguptime')}</div>
            <div className="font-display font-extrabold text-xl mt-1 text-ink tnum">{avgUptime}%</div>
          </div>
          <div className="bg-panel px-4 py-3">
            <div className="text-[10px] text-faint tracking-wider">{t('src.latency')}</div>
            <div className="font-display font-extrabold text-xl mt-1 text-cyan tnum">{avgLatency}ms</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[12px] min-w-[860px]">
            <thead>
              <tr className="text-faint text-[10px] tracking-wider border-b hair">
                <th className="text-left font-medium py-2 px-3">#</th>
                <th className="text-left font-medium py-2 px-3">{t('nav.sources')}</th>
                <th className="text-left font-medium py-2 px-3">{t('src.role')}</th>
                <th className="text-left font-medium py-2 px-3">{t('src.tier')}</th>
                <th className="text-left font-medium py-2 px-3">{t('src.quota')}</th>
                <th className="text-left font-medium py-2 px-3">{t('src.covers')}</th>
                <th className="text-right font-medium py-2 px-3">{t('src.latency')}</th>
                <th className="text-right font-medium py-2 px-3">{t('src.uptime')}</th>
                <th className="text-left font-medium py-2 px-3">{t('src.key')}</th>
                <th className="text-right font-medium py-2 px-3">{t('src.health')}</th>
              </tr>
            </thead>
            <tbody>
              {DATA_SOURCES.map((s, i) => {
                const ok = s.health === 'OK';
                return (
                  <tr key={s.name} className="border-b hair hover:bg-panel2/60 transition-colors">
                    <td className="py-2.5 px-3 text-faint tnum">{String(i + 1).padStart(2, '0')}</td>
                    <td className="py-2.5 px-3 text-ink font-semibold whitespace-nowrap">{s.name}</td>
                    <td className="py-2.5 px-3 text-dim whitespace-nowrap">{t(s.role)}</td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-sm border tracking-wide whitespace-nowrap ${tierColor[s.tier]}`}>{s.tier}</span>
                    </td>
                    <td className="py-2.5 px-3 text-dim whitespace-nowrap">{s.quota}</td>
                    <td className="py-2.5 px-3 text-dim">{lang === 'zh' ? s.coversZh : s.coversEn}</td>
                    <td className="py-2.5 px-3 text-right tnum text-dim">{s.latency}ms</td>
                    <td className={`py-2.5 px-3 text-right tnum font-semibold ${s.uptime >= 99.9 ? 'text-up' : 'text-gold'}`}>{s.uptime}%</td>
                    <td className="py-2.5 px-3">
                      {s.env === 'no-key' || s.env === 'bundled' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-cyan bg-cyan/10 border border-cyan/30 rounded-sm px-1.5 py-0.5">{s.env}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber bg-amber/10 border border-amber/30 rounded-sm px-1.5 py-0.5 whitespace-nowrap">
                          <KeyRound size={10} /> {s.env}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${ok ? 'text-up' : 'text-gold'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-up pulse-dot' : 'bg-gold blink'}`} />
                        {ok ? t('src.health.ok') : t('src.health.degraded')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
