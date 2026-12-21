// Idioma de los textos que genera el motor (bonos de lazos, registro…).
// La interfaz lo fija al arrancar; por defecto, español.
export type EngineLang = 'es' | 'en';
let current: EngineLang = 'es';
export const engineLang = () => current;
export function setEngineLang(l: EngineLang) {
  current = l;
}
/** Elige el texto según el idioma actual. */
export const L = (es: string, en: string) => (current === 'en' ? en : es);

let dict: Record<string, string> = {};
/** Diccionario español → inglés de los textos del motor (registro, avisos). */
export function setEngineDict(d: Record<string, string>) {
  dict = d;
}
/** Traduce un texto del motor; {0}, {1}… se sustituyen por los argumentos. */
export function tx(key: string, ...args: unknown[]): string {
  const text = current === 'en' ? (dict[key] ?? key) : key;
  return args.length ? text.replace(/\{(\d+)\}/g, (_, i) => (args[Number(i)] === false || args[Number(i)] == null ? '' : String(args[Number(i)]))) : text;
}
