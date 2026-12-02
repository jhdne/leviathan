import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { api, type Whale, type Token, type Tx, type Signal, type Stats, fmtUSD } from './lib/api';
import { useI18n } from './lib/i18n';
import { THEMES, applyTheme, type ThemeId } from './lib/themes';
import { playAlertChime } from './lib/alertSound';
import Sidebar from './components/Sidebar';
import StatsTicker from './components/StatsTicker';
import SignalCard from './components/SignalCard';
import DeepResearch from './components/DeepResearch';
import FlowStream from './components/FlowStream';
import WhaleTable from './components/WhaleTable';
import TokenWatchlist from './components/TokenWatchlist';
import DataSources from './components/DataSources';
import { Radar, Fish, Waves, Coins, Activity, Database, Signal as SignalIcon, AlertTriangle, RefreshCw, Globe, ChevronDown, Bell, BellOff, Palette, Check } from 'lucide-react';

const REFRESH_MS = 9000;

function dateKey(iso: string) { if (!iso) return ''; const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10); }

function Panel({ title, icon: Icon, right, children, className = '' }: any) {
  return (
    <section className={`panel rounded-sm flex flex-col ${className}`}>
      <header className="flex items-center justify-between px-3.5 h-10 border-b hair shrink-0">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={14} className="text-gold" />}
          <h3 className="text-[11px] tracking-[0.18em] text-dim font-semibold">{title}</h3>
        </div>
        {right}
      </header>
      <div className="flex-1 min-h-0">{children}</div>
    </section>
  );
}

function StatCell({ label, value, sub, cls }: { label: string; value: string; sub?: string; cls?: string }) {
  return (
    <div className="bg-panel px-4 py-3">
      <div className="text-[10px] text-faint tracking-wider">{label}</div>
      <div className={`font-display font-extrabold text-xl mt-1 tnum ${cls || 'text-ink'}`}>{value}</div>
      {sub && <div className="text-[10px] text-faint mt-0.5">{sub}</div>}
    </div>
  );
}

export default function App() {
  const { t, lang, toggle } = useI18n();
  const [view, setView] = useState('terminal');
  const [whales, setWhales] = useState<Whale[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<Signal | null>(null);
  const [newIds, setNewIds] = useState<Set<number>>(new Set());
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [pulsing, setPulsing] = useState(false);
  const [openDates, setOpenDates] = useState<Set<string>>(new Set());
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem('lev_sound') === '1');
  const [theme, setTheme] = useState<ThemeId>(() => (localStorage.getItem('lev_theme') as ThemeId) || 'midnight');
  const [themeMenu, setThemeMenu] = useState(false);
  const prevTx = useRef<Set<number>>(new Set());
  const prevSigIds = useRef<Set<number>>(new Set());
  const soundRef = useRef(soundOn);

  useEffect(() => { soundRef.current = soundOn; localStorage.setItem('lev_sound', soundOn ? '1' : '0'); }, [soundOn]);
  useEffect(() => { applyTheme(theme); localStorage.setItem('lev_theme', theme); }, [theme]);

  const load = useCallback(async (initial = false) => {
    try {
      setPulsing(true);
      const [w, tk, tx, sg, st] = await Promise.all([
        api.whales(), api.tokens(), api.transactions(70), api.signals(), api.stats(),
      ]);
      setWhales(w); setTokens(tk); setSignals(sg); setStats(st);
      const incoming = new Set<number>();
      if (!initial) tx.forEach(t => { if (!prevTx.current.has(t.id)) incoming.add(t.id); });
      setNewIds(incoming);
      prevTx.current = new Set(tx.map(t => t.id));
      // sound alert on newly-detected signals
      const sigIds = new Set(sg.map(s => s.id));
      if (!initial) {
        const fresh = sg.some(s => !prevSigIds.current.has(s.id));
        if (fresh && soundRef.current) playAlertChime();
      }
      prevSigIds.current = sigIds;
      setTxs(tx);
      setError('');
      setLastSync(new Date());
    } catch (e: any) {
      setError(e.message || 'Feed error');
    } finally {
      setLoading(false);
      setTimeout(() => setPulsing(false), 600);
    }
  }, []);

  useEffect(() => {
    load(true);
    const id = setInterval(() => load(false), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  // --- signal date segmentation: newest date = "today / live", rest archived ---
  const { todaySignals, archivedGroups, todayKey } = useMemo(() => {
    if (!signals.length) return { todaySignals: [] as Signal[], archivedGroups: [] as [string, Signal[]][], todayKey: '' };
    const keys = signals.map(s => dateKey(s.detected_at)).sort().reverse();
    const tKey = keys[0];
    const today = signals.filter(s => dateKey(s.detected_at) === tKey);
    const olderMap = new Map<string, Signal[]>();
    signals.filter(s => dateKey(s.detected_at) !== tKey).forEach(s => {
      const k = dateKey(s.detected_at);
      if (!olderMap.has(k)) olderMap.set(k, []);
      olderMap.get(k)!.push(s);
    });
    const groups = Array.from(olderMap.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    return { todaySignals: today, archivedGroups: groups, todayKey: tKey };
  }, [signals]);

  const fmtDate = (k: string) => new Date(k + 'T00:00:00Z').toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const toggleDate = (k: string) => setOpenDates(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const toggleWatch = async (tok: Token) => {
    const nextWatched = !tok.watched;
    setTokens(prev => prev.map(x => x.id === tok.id ? { ...x, watched: nextWatched } : x));
    try {
      await api.toggleWatch(tok.id, nextWatched);
    } catch {
      setTokens(prev => prev.map(x => x.id === tok.id ? { ...x, watched: tok.watched } : x));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-dim gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-gradient-to-br from-amber to-gold flex items-center justify-center"><Fish size={20} className="text-void" /></div>
          <span className="font-display font-extrabold text-xl text-ink tracking-wide">LEVIATHAN</span>
        </div>
        <div className="flex items-center gap-2 text-[12px]"><RefreshCw size={14} className="animate-spin" /> {t('loading')}</div>
      </div>
    );
  }

  const critical = signals.filter(s => s.severity === 'CRITICAL').length;

  const enableSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next) playAlertChime(); // confirm + unlock audio on user gesture
  };

  const HeaderControls = (
    <div className="flex items-center gap-2">
      <button onClick={enableSound} title={soundOn ? t('sound.on') : t('sound.off')}
        className={`flex items-center justify-center w-8 h-8 border hair rounded-sm transition-colors ${soundOn ? 'text-gold border-gold/40 bg-gold/10' : 'text-faint hover:text-dim'}`}>
        {soundOn ? <Bell size={14} /> : <BellOff size={14} />}
      </button>
      <div className="relative">
        <button onClick={() => setThemeMenu(v => !v)} title={t('theme.label')}
          className="flex items-center justify-center w-8 h-8 border hair rounded-sm text-faint hover:text-gold transition-colors">
          <Palette size={14} />
        </button>
        {themeMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setThemeMenu(false)} />
            <div className="absolute right-0 mt-2 z-50 w-48 panel rounded-sm border hair shadow-xl p-1.5">
              <div className="text-[9px] tracking-[0.18em] text-faint px-2 py-1.5">{t('theme.label')}</div>
              {THEMES.map(th => (
                <button key={th.id} onClick={() => { setTheme(th.id); setThemeMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-sm hover:bg-panel2 transition-colors">
                  <span className="w-4 h-4 rounded-sm border border-line2 shrink-0" style={{ background: th.swatch }} />
                  <span className="text-[12px] text-ink flex-1 text-left">{t(th.labelKey)}</span>
                  {theme === th.id && <Check size={13} className="text-gold" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <button onClick={toggle} className="flex items-center gap-1.5 text-[11px] text-dim hover:text-gold border hair rounded-sm px-2 py-1 transition-colors">
        <Globe size={13} /> <span className="font-semibold">{lang === 'en' ? '中文' : 'EN'}</span>
      </button>
    </div>
  );

  return (
    <div className="h-screen flex overflow-hidden grid-tex">
      <Sidebar view={view} setView={setView} critical={critical} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 shrink-0 border-b hair bg-panel/70 flex items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="md:hidden w-7 h-7 rounded-sm bg-gradient-to-br from-amber to-gold flex items-center justify-center"><Fish size={15} className="text-void" /></div>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-display font-extrabold text-lg text-ink tracking-wide">LEVIATHAN</span>
              <span className="hidden sm:inline text-[10px] text-faint tracking-[0.25em]">{t('brand.sub')}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            {error && <span className="flex items-center gap-1.5 text-[11px] text-down"><AlertTriangle size={13} /> {error}</span>}
            <div className="hidden sm:flex items-center gap-2 text-[11px] text-dim">
              <span className={`w-2 h-2 rounded-full bg-up ${pulsing ? 'pulse-dot' : ''}`} />
              <span className="text-up font-semibold">{t('live')}</span>
              <span className="text-faint">· {t('synced')} {lastSync?.toLocaleTimeString('en-US', { hour12: false })}</span>
            </div>
            {HeaderControls}
            <button onClick={() => load(false)} className="text-faint hover:text-ink"><RefreshCw size={15} className={pulsing ? 'animate-spin' : ''} /></button>
          </div>
        </header>

        <StatsTicker stats={stats} tokens={tokens} />

        <div className="md:hidden flex border-b hair bg-panel/60 overflow-x-auto">
          {[['terminal', Activity], ['signals', Radar], ['whales', Fish], ['flows', Waves], ['tokens', Coins], ['sources', Database]].map(([id, Icon]: any) => (
            <button key={id} onClick={() => setView(id)} className={`flex-1 min-w-[72px] py-2.5 flex items-center justify-center gap-1.5 text-[10px] tracking-wider ${view === id ? 'text-gold border-b-2 border-gold' : 'text-faint'}`}>
              <Icon size={13} />{t(`nav.${id}`)}
            </button>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto p-3 md:p-4">
          {view === 'terminal' && (
            <div className="space-y-3 md:space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-px bg-line rounded-sm overflow-hidden border hair">
                <StatCell label={t('stat.aum')} value={fmtUSD(stats?.trackedAum || 0)} sub={`${stats?.trackedWhales} ${t('stat.aum.sub')}`} />
                <StatCell label={t('stat.netflow')} value={fmtUSD(stats?.netflow || 0)} cls={(stats?.netflow || 0) >= 0 ? 'text-up' : 'text-down'} sub={t('stat.netflow.sub')} />
                <StatCell label={t('stat.buy')} value={fmtUSD(stats?.buyVol || 0)} cls="text-up" />
                <StatCell label={t('stat.sell')} value={fmtUSD(stats?.sellVol || 0)} cls="text-down" />
                <StatCell label={t('stat.signals')} value={String(stats?.activeSignals || 0)} cls="text-gold" sub={`${critical} ${t('stat.signals.sub')}`} />
                <StatCell label={t('stat.edge')} value={`${Math.round((stats?.avgProbability || 0) * 100)}%`} cls="text-cyan" sub={`${stats?.newTokens} ${t('stat.edge.sub')}`} />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 md:gap-4">
                <Panel title={t('panel.priority')} icon={Radar} className="xl:col-span-2"
                  right={<span className="text-[10px] text-faint">{t('panel.priority.sub')}</span>}>
                  <div className="p-3 grid sm:grid-cols-2 gap-2.5 max-h-[520px] overflow-y-auto">
                    {todaySignals.map(s => (
                      <SignalCard key={s.id} s={s} active={open?.id === s.id} onOpen={() => setOpen(s)} />
                    ))}
                  </div>
                </Panel>

                <Panel title={t('panel.flow')} icon={Waves}
                  right={<span className="flex items-center gap-1 text-[10px] text-up"><span className="w-1.5 h-1.5 rounded-full bg-up blink" />{t('panel.streaming')}</span>}>
                  <div className="max-h-[520px] overflow-y-auto">
                    <FlowStream txs={txs.slice(0, 40)} newIds={newIds} />
                  </div>
                </Panel>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-5 gap-3 md:gap-4">
                <Panel title={t('panel.leaderboard')} icon={Fish} className="xl:col-span-3">
                  <div className="max-h-[420px] overflow-y-auto"><WhaleTable whales={whales.slice(0, 12)} compact /></div>
                </Panel>
                <Panel title={t('panel.watchlist')} icon={Coins} className="xl:col-span-2">
                  <div className="max-h-[420px] overflow-y-auto"><TokenWatchlist tokens={tokens.slice(0, 8)} onToggle={toggleWatch} /></div>
                </Panel>
              </div>

              <DataNote />
            </div>
          )}

          {view === 'signals' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[11px] text-dim">
                <SignalIcon size={14} className="text-gold shrink-0" />
                <span>{t('signals.intro')}</span>
              </div>

              {/* TODAY · live signals */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-up blink" />
                  <span className="text-[11px] tracking-[0.18em] text-ink font-semibold">{t('signals.today')}</span>
                  <span className="text-[10px] text-faint">· {todayKey && fmtDate(todayKey)} · {todaySignals.length}</span>
                </div>
                {todaySignals.length ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {todaySignals.map(s => <SignalCard key={s.id} s={s} active={open?.id === s.id} onOpen={() => setOpen(s)} />)}
                  </div>
                ) : (
                  <div className="text-[11px] text-faint panel rounded-sm p-4">{t('signals.none_today')}</div>
                )}
              </div>

              {/* ARCHIVED · collapsed by date */}
              {archivedGroups.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Database size={12} className="text-faint" />
                    <span className="text-[11px] tracking-[0.18em] text-dim font-semibold">{t('signals.archived')}</span>
                    <span className="text-[10px] text-faint">· {t('signals.archived.hint')}</span>
                  </div>
                  <div className="space-y-2">
                    {archivedGroups.map(([k, group]) => {
                      const expanded = openDates.has(k);
                      return (
                        <div key={k} className="panel rounded-sm overflow-hidden">
                          <button onClick={() => toggleDate(k)}
                            className="w-full flex items-center justify-between px-4 h-11 hover:bg-panel2/60 transition-colors">
                            <div className="flex items-center gap-3">
                              <ChevronDown size={15} className={`text-faint transition-transform ${expanded ? '' : '-rotate-90'}`} />
                              <span className="text-[12px] text-ink font-semibold">{fmtDate(k)}</span>
                              <span className="text-[10px] text-faint">{group.length} {t('nav.signals').toLowerCase()}</span>
                            </div>
                            <span className="text-[10px] text-gold">{expanded ? t('signals.hide') : t('signals.show')}</span>
                          </button>
                          {expanded && (
                            <div className="p-3 border-t hair grid md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {group.map(s => <SignalCard key={s.id} s={s} active={open?.id === s.id} onOpen={() => setOpen(s)} />)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <DataNote />
            </div>
          )}

          {view === 'whales' && (
            <Panel title={`${t('panel.tracked')} · ${whales.length}`} icon={Fish}>
              <WhaleTable whales={whales} />
            </Panel>
          )}

          {view === 'flows' && (
            <Panel title={t('panel.flow.full')} icon={Waves}
              right={<span className="flex items-center gap-1 text-[10px] text-up"><span className="w-1.5 h-1.5 rounded-full bg-up blink" />{t('panel.streaming')}</span>}>
              <FlowStream txs={txs} newIds={newIds} />
            </Panel>
          )}

          {view === 'tokens' && (
            <Panel title={t('panel.universe')} icon={Coins}>
              <TokenWatchlist tokens={tokens} onToggle={toggleWatch} />
            </Panel>
          )}

          {view === 'sources' && (
            <div className="space-y-3">
              <DataSources />
              <DataNote />
            </div>
          )}
        </main>
      </div>

      {open && <DeepResearch signal={open} whales={whales} onClose={() => setOpen(null)} />}
    </div>
  );
}

function DataNote() {
  const { t } = useI18n();
  return (
    <div className="panel rounded-sm p-3.5 flex items-start gap-2.5">
      <Database size={14} className="text-faint mt-0.5 shrink-0" />
      <p className="text-[10px] text-faint leading-relaxed">
        <b className="text-dim">{t('note.title')}</b> {t('note.body')}
      </p>
    </div>
  );
}
