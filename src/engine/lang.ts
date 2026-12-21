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
