import type { Token } from '../lib/api';
import { fmtUSD, fmtPrice, fmtPct } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { Star } from 'lucide-react';

export default function TokenWatchlist({ tokens, onToggle }: { tokens: Token[]; onToggle: (t: Token) => void }) {
  const { t } = useI18n();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[12px] min-w-[620px]">
        <thead>
          <tr className="text-faint text-[10px] tracking-wider border-b hair">
            <th className="w-8 py-2 px-3"></th>
            <th className="text-left font-medium py-2 px-3">{t('tbl.token')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.price')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.24h')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.netflow')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.holders')}</th>
            <th className="text-right font-medium py-2 px-3">{t('tbl.liquidity')}</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map(tok => (
            <tr key={tok.id} className="border-b hair hover:bg-panel2/60 transition-colors">
              <td className="py-2.5 px-3">
                <button onClick={() => onToggle(tok)} className={tok.watched ? 'text-gold' : 'text-faint hover:text-dim'}>
                  <Star size={14} fill={tok.watched ? 'currentColor' : 'none'} />
                </button>
              </td>
              <td className="py-2.5 px-3">
                <div className="flex items-center gap-2">
                  <span className="text-ink font-semibold">{tok.symbol}</span>
                  {tok.is_new && <span className="text-[8px] px-1 rounded-sm border border-cyan/40 text-cyan">NEW {tok.age_days}d</span>}
                </div>
                <div className="text-faint text-[10px]">{tok.name} · {tok.chain}</div>
              </td>
              <td className="py-2.5 px-3 text-right text-ink tnum">{fmtPrice(tok.price)}</td>
              <td className={`py-2.5 px-3 text-right tnum font-semibold ${tok.change_24h >= 0 ? 'text-up' : 'text-down'}`}>{fmtPct(tok.change_24h)}</td>
              <td className={`py-2.5 px-3 text-right tnum font-semibold ${tok.whale_netflow_24h >= 0 ? 'text-up' : 'text-down'}`}>{fmtUSD(tok.whale_netflow_24h)}</td>
              <td className="py-2.5 px-3 text-right text-dim tnum">{tok.whale_holders}</td>
              <td className="py-2.5 px-3 text-right text-dim tnum">{fmtUSD(tok.liquidity_usd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
