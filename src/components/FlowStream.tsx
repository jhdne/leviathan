import type { Tx } from '../lib/api';
import { fmtUSD, shortAddr, timeAgo } from '../lib/api';
import { ArrowUpRight, ArrowDownRight, ArrowLeftRight } from 'lucide-react';

const tierDot: Record<string, string> = {
  INSTITUTIONAL: 'bg-violet', ALPHA: 'bg-gold', SMART: 'bg-cyan', EMERGING: 'bg-dim',
};

export default function FlowStream({ txs, newIds }: { txs: Tx[]; newIds: Set<number> }) {
  return (
    <div className="divide-y divide-[color:var(--color-line)]">
      {txs.map(t => {
        const buy = t.action === 'BUY';
        const sell = t.action === 'SELL';
        const Icon = buy ? ArrowUpRight : sell ? ArrowDownRight : ArrowLeftRight;
        const col = buy ? 'text-up' : sell ? 'text-down' : 'text-dim';
        return (
          <div key={t.id} className={`px-3 py-2 flex items-center gap-3 text-[12px] ${newIds.has(t.id) ? 'flash' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tierDot[t.whales?.tier || 'SMART']}`} />
            <Icon size={14} className={`${col} shrink-0`} />
            <div className="w-[150px] shrink-0 min-w-0">
              <div className="text-ink truncate font-medium">{t.whales?.label}</div>
              <div className="text-faint text-[10px]">{shortAddr(t.whales?.address || '')}</div>
            </div>
            <div className={`w-[52px] shrink-0 font-semibold ${col}`}>{t.action}</div>
            <div className="flex items-center gap-1.5 w-[86px] shrink-0">
              <span className="text-ink font-semibold">{t.tokens?.symbol}</span>
              {t.tokens?.is_new && <span className="text-[8px] px-1 rounded-sm border border-cyan/40 text-cyan">NEW</span>}
            </div>
            <div className="flex-1 text-right text-ink font-semibold tnum">{fmtUSD(t.amount_usd)}</div>
            <div className="w-[42px] text-right text-faint text-[10px] shrink-0">{timeAgo(t.block_time)}</div>
          </div>
        );
      })}
    </div>
  );
}
