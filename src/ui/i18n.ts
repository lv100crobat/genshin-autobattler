// Idioma del juego: español (original) o inglés.
// Las claves son el texto en español; {0}, {1}… se sustituyen por los argumentos.
import { EN } from './i18n-en';
import { EN_COMBAT } from './i18n-data';

export type Lang = 'es' | 'en';
const LANG_KEY = 'genshin-autobattler-lang';

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export const lang: Lang = readLang();
if (typeof document !== 'undefined') document.documentElement.lang = lang;
/** Formato de números según el idioma. */
export const locale = lang === 'en' ? 'en-US' : 'es';

/** Cambia el idioma y recarga la página para aplicarlo en todo el juego. */
export function setLang(l: Lang) {
  try {
    localStorage.setItem(LANG_KEY, l);
  } catch {
    /* sin almacenamiento: no se puede recordar */
  }
  if (typeof location !== 'undefined') location.reload();
}

export function tr(key: string, ...args: (string | number | null | undefined | boolean)[]): string {
  const text = lang === 'en' ? (EN[key] ?? key) : key;
  return args.length
    ? text.replace(/\{(\d+)\}/g, (_, i) => {
        const v = args[Number(i)];
        return v === false || v == null ? '' : String(v);
      })
    : text;
}

/** Nombres flotantes del combate (reacciones, avisos de enemigos, invocaciones). */
export function trCombat(name: string): string {
  if (lang !== 'en') return name;
  const m = name.match(/^(Escudo|Absorbe|Rota a) (\w+)$/);
  if (m) return m[1] === 'Escudo' ? `${m[2]} Shield` : m[1] === 'Absorbe' ? `Absorbs ${m[2]}` : `Shifts to ${m[2]}`;
  return EN_COMBAT[name] ?? EN[name] ?? name;
}
