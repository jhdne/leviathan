import type { Signal } from '../lib/api';
import { fmtUSD, timeAgo } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { Users, Sparkles, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const sevColor: Record<string, string> = {
  CRITICAL: 'text-down border-down/40 bg-down/10',
  HIGH: 'text-gold border-gold/40 bg-gold/10',
  MEDIUM: 'text-cyan border-cyan/40 bg-cyan/10',
};

export default function SignalCard({ s, onOpen, active }: { s: Signal; onOpen: () => void; active?: boolean }) {
  const { t } = useI18n();
  const pct = Math.round(s.probability * 100);
  const acc = s.direction === 'ACCUMULATION';
  const probColor = pct >= 70 ? 'text-up' : pct >= 50 ? 'text-gold' : 'text-amber';
  return (
    <button onClick={onOpen}
      className={`w-full text-left panel rounded-sm p-3.5 hover:border-line2 transition-all group ${active ? 'border-gold/60 ring-1 ring-gold/20' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`shrink-0 w-9 h-9 rounded-sm border flex items-center justify-center ${s.type === 'CLUSTER' ? 'border-violet/40 bg-violet/10 text-violet' : 'border-cyan/40 bg-cyan/10 text-cyan'}`}>
            {s.type === 'CLUSTER' ? <Users size={16} /> : <Sparkles size={16} />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-ink text-sm">{s.tokens?.symbol}</span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded-sm border tracking-wider ${sevColor[s.severity]}`}>{s.severity}</span>
              {s.tokens?.is_new && <span className="text-[9px] px-1.5 py-0.5 rounded-sm border border-cyan/40 bg-cyan/10 text-cyan">NEW</span>}
            </div>
            <div className="text-[11px] text-dim mt-0.5 truncate">{s.title}</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className={`font-display font-extrabold text-lg leading-none ${probColor}`}>{pct}%</div>
          <div className="text-[9px] text-faint tracking-wider mt-0.5">{t('card.edge')}</div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-3 text-[11px]">
        <span className={`inline-flex items-center gap-1 font-semibold ${acc ? 'text-up' : 'text-down'}`}>
          {acc ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {t(`dir.${s.direction}`)}
        </span>
        <span className="text-dim"><span className="text-ink font-semibold">{s.whale_count}</span> {t('card.whales')}</span>
        <span className="text-dim">{fmtUSD(s.total_volume_usd)}</span>
        <span className="text-faint">{timeAgo(s.detected_at)} {t('card.ago')}</span>
      </div>
    </button>
  );
}
