import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { dict, type Lang } from './translations';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; toggle: () => void; t: (k: string) => string };
const I18nContext = createContext<Ctx>({ lang: 'en', setLang: () => {}, toggle: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lev_lang') as Lang) || 'en');
  useEffect(() => { localStorage.setItem('lev_lang', lang); document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'; }, [lang]);
  const t = useCallback((k: string) => (dict[lang] as Record<string, string>)[k] ?? (dict.en as Record<string, string>)[k] ?? k, [lang]);
  const toggle = useCallback(() => setLang((l) => (l === 'en' ? 'zh' : 'en')), []);
  return <I18nContext.Provider value={{ lang, setLang, toggle, t }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
