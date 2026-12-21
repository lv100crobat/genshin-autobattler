// Aplica el idioma elegido a los datos del juego al arrancar (la página se recarga al cambiarlo).
import { adeptusTierText, BOND_BY_ID } from '../engine/bonds';
import { CHAR_BY_ID } from '../engine/data';
import { setEngineLang } from '../engine/lang';
import { lang } from './i18n';
import { EN_BONDS, EN_CHARS } from './i18n-data';

export function applyLanguage() {
  if (lang !== 'en') return;
  setEngineLang('en');
  const REGION: Record<string, string> = { Arconte: 'Archon', Errante: 'Voyager', 'Nod Krai': 'Nod-Krai', Viajero: 'Traveler' };
  for (const c of Object.values(CHAR_BY_ID)) c.region = REGION[c.region] ?? c.region;
  for (const [id, tx] of Object.entries(EN_CHARS)) {
    const c = CHAR_BY_ID[id];
    if (!c) continue;
    if (tx.name) c.name = tx.name;
    c.kit = { ...c.kit, ...Object.fromEntries(Object.entries(tx).filter(([k]) => k !== 'name')) };
  }
  for (const [id, tx] of Object.entries(EN_BONDS)) {
    const b = BOND_BY_ID[id];
    if (!b) continue;
    b.name = tx.name;
    if (tx.tiers) b.tiers = tx.tiers;
    if (tx.note) b.note = tx.note;
  }
  // Adepti: los niveles se generan a partir de los valores del juego.
  const ad = BOND_BY_ID.adeptus;
  if (ad) ad.tiers = [0, 1, 2, 3].map((l) => `To the chosen one: ${adeptusTierText(l)}`);
}
