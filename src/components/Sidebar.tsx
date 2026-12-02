import { Radar, Fish, Waves, Coins, Activity, Database } from 'lucide-react';
import { useI18n } from '../lib/i18n';

const NAV = [
  { id: 'terminal', key: 'nav.terminal', icon: Activity },
  { id: 'signals', key: 'nav.signals', icon: Radar },
  { id: 'whales', key: 'nav.whales', icon: Fish },
  { id: 'flows', key: 'nav.flows', icon: Waves },
  { id: 'tokens', key: 'nav.tokens', icon: Coins },
  { id: 'sources', key: 'nav.sources', icon: Database },
];

export default function Sidebar({ view, setView, critical }: { view: string; setView: (v: string) => void; critical: number }) {
  const { t } = useI18n();
  return (
    <aside className="hidden md:flex flex-col w-[76px] shrink-0 border-r hair bg-panel/60">
      <div className="h-14 flex items-center justify-center border-b hair">
        <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-amber to-gold flex items-center justify-center">
          <Fish size={18} className="text-void" />
        </div>
      </div>
      <nav className="flex-1 py-3 flex flex-col gap-1">
        {NAV.map(n => {
          const active = view === n.id;
          const Icon = n.icon;
          return (
            <button key={n.id} onClick={() => setView(n.id)}
              className={`relative mx-2 py-3 rounded-sm flex flex-col items-center gap-1.5 transition-colors ${active ? 'bg-panel2 text-gold' : 'text-faint hover:text-dim hover:bg-panel2/50'}`}>
              {active && <span className="absolute left-0 top-2 bottom-2 w-[2px] bg-gold rounded-full" />}
              <Icon size={18} />
              <span className="text-[8px] tracking-[0.15em]">{t(n.key)}</span>
              {n.id === 'signals' && critical > 0 && (
                <span className="absolute top-2 right-3 w-4 h-4 rounded-full bg-down text-void text-[9px] font-bold flex items-center justify-center">{critical}</span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
