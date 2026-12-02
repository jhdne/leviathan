import type { Signal, Whale } from '../lib/api';
import { fmtUSD, fmtPrice, fmtPct, shortAddr } from '../lib/api';
import { useI18n } from '../lib/i18n';
import Gauge from './Gauge';
import { X, Users, Sparkles, TrendingUp, Clock, Droplet, Shield, Activity, Gauge as GaugeIcon } from 'lucide-react';

const FACTOR_META: { key: keyof Signal['factors']; lk: string; dk: string; weight: number; icon: any }[] = [
  { key: 'confluence', lk: 'f.confluence', dk: 'f.confluence.d', weight: 0.28, icon: Users },
  { key: 'whale_quality', lk: 'f.quality', dk: 'f.quality.d', weight: 0.24, icon: Shield },
  { key: 'timing', lk: 'f.timing', dk: 'f.timing.d', weight: 0.18, icon: Clock },
  { key: 'liquidity', lk: 'f.liquidity', dk: 'f.liquidity.d', weight: 0.14, icon: Droplet },
  { key: 'momentum', lk: 'f.momentum', dk: 'f.momentum.d', weight: 0.10, icon: TrendingUp },
  { key: 'risk', lk: 'f.risk', dk: 'f.risk.d', weight: 0.06, icon: Activity },
];

function FactorBar({ label, value, weight, icon: Icon, desc }: { label: string; value: number; weight: number; icon: any; desc: string }) {
  const color = value >= 70 ? 'var(--color-up)' : value >= 50 ? 'var(--color-gold)' : value >= 35 ? 'var(--color-amber)' : 'var(--color-down)';
  return (
    <div className="py-2.5 border-b hair last:border-0">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <Icon size={13} className="text-dim" />
          <span className="text-[12px] text-ink font-semibold">{label}</span>
          <span className="text-[9px] text-faint">w={(weight * 100).toFixed(0)}%</span>
        </div>
        <span className="text-[12px] font-semibold tnum" style={{ color }}>{Math.round(value)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-line overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color, transition: 'width .8s cubic-bezier(.2,.8,.2,1)' }} />
      </div>
      <div className="text-[10px] text-faint mt-1">{desc}</div>
    </div>
  );
}

export default function DeepResearch({ signal, whales, onClose }: { signal: Signal; whales: Whale[]; onClose: () => void }) {
  const { t } = useI18n();
  const parts = whales.filter(w => (signal.whale_ids || []).includes(w.id));
  const tok = signal.tokens;
  const weighted = FACTOR_META.reduce((a, f) => a + (signal.factors?.[f.key] || 0) * f.weight, 0);
  const verdict = signal.probability >= 0.7 ? t('dr.verdict.high') : signal.probability >= 0.5 ? t('dr.verdict.mid') : t('dr.verdict.low');

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-void/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto h-full w-full max-w-[560px] bg-panel border-l hair overflow-y-auto">
        <div className="sticky top-0 z-10 bg-panel/95 backdrop-blur border-b hair px-5 py-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-[0.2em] text-faint">{t('dr.header')} · {signal.type === 'CLUSTER' ? t('dr.cluster') : t('dr.newtoken')}</span>
            </div>
            <div className="flex items-center gap-2.5 mt-1.5">
              <h2 className="font-display font-extrabold text-2xl text-ink">{tok?.symbol}</h2>
              <span className="text-[11px] text-dim">{tok?.name}</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-sm border border-line2 text-dim">{tok?.chain}</span>
              {tok?.is_new && <span className="text-[9px] px-1.5 py-0.5 rounded-sm border border-cyan/40 bg-cyan/10 text-cyan">NEW · {tok?.age_days}d</span>}
            </div>
          </div>
          <button onClick={onClose} className="text-faint hover:text-ink p-1"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-5">
          <div className="panel rounded-sm p-5 flex items-center gap-5">
            <Gauge value={signal.probability} size={150} />
            <div className="flex-1">
              <div className="text-[10px] tracking-[0.2em] text-faint mb-1">{t('dr.verdict')}</div>
              <div className="font-display font-bold text-lg text-ink leading-tight">{verdict}</div>
              <div className="text-[11px] text-dim mt-2 leading-relaxed">{signal.thesis}</div>
              <div className="flex items-center gap-2 mt-3 text-[10px] text-faint">
                <GaugeIcon size={12} /> {t('dr.composite')} {Math.round(weighted)}/100
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px bg-line rounded-sm overflow-hidden border hair">
            {[
              { k: t('dr.m.whales'), v: String(signal.whale_count) },
              { k: t('dr.m.netflow'), v: fmtUSD(signal.total_volume_usd) },
              { k: t('dr.m.window'), v: `${signal.window_mins} ${t('min')}` },
              { k: t('dr.m.direction'), v: t(`dir.${signal.direction}`), cls: signal.direction === 'ACCUMULATION' ? 'text-up' : 'text-down' },
              { k: t('dr.m.price'), v: fmtPrice(tok?.price || 0) },
              { k: t('dr.m.change'), v: fmtPct(tok?.change_24h || 0), cls: (tok?.change_24h || 0) >= 0 ? 'text-up' : 'text-down' },
              { k: t('dr.m.mcap'), v: fmtUSD(tok?.market_cap || 0) },
              { k: t('dr.m.liq'), v: fmtUSD(tok?.liquidity_usd || 0) },
            ].map((m, i) => (
              <div key={i} className="bg-panel p-3">
                <div className="text-[10px] text-faint tracking-wide">{m.k}</div>
                <div className={`text-sm font-semibold mt-1 ${m.cls || 'text-ink'}`}>{m.v}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="text-[10px] tracking-[0.2em] text-faint mb-2">{t('dr.decomp')}</div>
            <div className="panel rounded-sm px-4">
              {FACTOR_META.map(f => (
                <FactorBar key={f.key} label={t(f.lk)} value={signal.factors?.[f.key] ?? 0} weight={f.weight} icon={f.icon} desc={t(f.dk)} />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] tracking-[0.2em] text-faint mb-2 flex items-center gap-1.5">
              {signal.type === 'CLUSTER' ? <Users size={12} /> : <Sparkles size={12} />} {t('dr.participants')}
            </div>
            <div className="space-y-px bg-line rounded-sm overflow-hidden border hair">
              {parts.map(w => (
                <div key={w.id} className="bg-panel px-3 py-2.5 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] text-ink font-semibold truncate">{w.label}</span>
                      <span className="text-[9px] px-1 py-0.5 rounded-sm border border-line2 text-dim">{w.tier}</span>
                    </div>
                    <div className="text-[10px] text-faint mt-0.5">{shortAddr(w.address)} · {w.chain}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[12px] text-up font-semibold">{(w.win_rate).toFixed(0)}% {t('dr.win')}</div>
                    <div className="text-[10px] text-dim">{fmtUSD(w.pnl_30d)} 30d</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[10px] text-faint leading-relaxed border-t hair pt-3">
            {signal.detail}
          </div>
        </div>
      </div>
    </div>
  );
}
