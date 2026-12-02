export type ThemeId = 'midnight' | 'navy' | 'graphite' | 'oxblood' | 'forest';

type ThemeVars = {
  void: string; panel: string; panel2: string;
  amber: string; gold: string; cyan: string;
};

export const THEMES: { id: ThemeId; labelKey: string; swatch: string; vars: ThemeVars }[] = [
  { id: 'midnight', labelKey: 'theme.midnight', swatch: '#06080d', vars: { void: '#06080d', panel: '#0b0f17', panel2: '#0f1521', amber: '#f5a623', gold: '#ffcc33', cyan: '#4fd1e0' } },
  { id: 'navy', labelKey: 'theme.navy', swatch: '#050a14', vars: { void: '#050a14', panel: '#0a1120', panel2: '#0e1830', amber: '#4fa3ff', gold: '#7ec8ff', cyan: '#5be0ff' } },
  { id: 'graphite', labelKey: 'theme.graphite', swatch: '#0a0a0c', vars: { void: '#0a0a0c', panel: '#121214', panel2: '#17171b', amber: '#d4a65a', gold: '#e6c98a', cyan: '#8fd0d6' } },
  { id: 'oxblood', labelKey: 'theme.oxblood', swatch: '#0c0708', vars: { void: '#0c0708', panel: '#150a0c', panel2: '#1c0f12', amber: '#ff6b6b', gold: '#ff9a5a', cyan: '#f0a3b0' } },
  { id: 'forest', labelKey: 'theme.forest', swatch: '#050d09', vars: { void: '#050d09', panel: '#0a1510', panel2: '#0f1d16', amber: '#35d07f', gold: '#7ff0b0', cyan: '#5fe0c0' } },
];

export function applyTheme(id: ThemeId) {
  const theme = THEMES.find((t) => t.id === id) || THEMES[0];
  const root = document.documentElement;
  const v = theme.vars;
  root.style.setProperty('--color-void', v.void);
  root.style.setProperty('--color-panel', v.panel);
  root.style.setProperty('--color-panel2', v.panel2);
  root.style.setProperty('--color-amber', v.amber);
  root.style.setProperty('--color-gold', v.gold);
  root.style.setProperty('--color-cyan', v.cyan);
}
