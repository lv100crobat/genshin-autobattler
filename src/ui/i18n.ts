// Idioma del juego: español (original) o inglés.
// Las claves son el texto en español; {0}, {1}… se sustituyen por los argumentos.
import { EN } from './i18n-en';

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
