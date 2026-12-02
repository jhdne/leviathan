import type { Whale } from '../lib/api';
import { fmtUSD, shortAddr } from '../lib/api';
import { useI18n } from '../lib/i18n';

const tierColor: Record<string, string> = {
  INSTITUTIONAL: 'text-violet border-violet/40 bg-violet/10',
  ALPHA: 'text-gold border-gold/40 bg-gold/10',
  SMART: 'text-cyan border-cyan/40 bg-cyan/10',
  EMERGING: 'text-dim border-line2 bg-panel2',
};

export default function WhaleTable({ whales, compact }: { whales: Whale[]; compact?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[12px] min-w-[560px]">
        <thead>
          <tr className="text-faint text-[10px] tracking-wider border-b hair">
            <th className="text-left font-medium py-2 px-3">{t('tbl.rank')}</th>
            <th className="text-left font-medium py-2 px-3">{t('tbl.wallet')}</th>
            <th className="text-left font-medium py-2 px-3">{t('tbl.tier')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.balance')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.win')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.pnl')}</th>
            {!compact && <th className="text-right font-medium py-2 px-3">{t('tbl.tx')}</th>}
          </tr>
        </thead>
        <tbody>
          {whales.map((w, i) => (
            <tr key={w.id} className="border-b hair hover:bg-panel2/60 transition-colors">
              <td className="py-2.5 px-3 text-faint tnum">{String(i + 1).padStart(2, '0')}</td>
              <td className="py-2.5 px-3">
                <div className="text-ink font-semibold">{w.label}</div>
                <div className="text-faint text-[10px]">{shortAddr(w.address)} · {w.chain}</div>
              </td>
              <td className="py-2.5 px-3">
                <span className={`text-[9px] px-1.5 py-0.5 rounded-sm border tracking-wide ${tierColor[w.tier]}`}>{w.tier}</span>
              </td>
              <td className="py-2.5 px-3 text-right text-ink font-semibold tnum">{fmtUSD(w.balance_usd)}</td>
              <td className="py-2.5 px-3 text-right tnum text-up font-semibold">{w.win_rate.toFixed(0)}%</td>
              <td className={`py-2.5 px-3 text-right tnum font-semibold ${w.pnl_30d >= 0 ? 'text-up' : 'text-down'}`}>{fmtUSD(w.pnl_30d)}</td>
              {!compact && <td className="py-2.5 px-3 text-right text-dim tnum">{w.tx_count}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
