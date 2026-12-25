// Aplica el idioma elegido a los datos del juego al arrancar (la página se recarga al cambiarlo).
import { adeptusTierText, BOND_BY_ID } from '../engine/bonds';
import { CHAR_BY_ID } from '../engine/data';
import { TRIBE_BY_ID, TRIBE_ENEMIES } from '../engine/enemies';
import { setEngineDict, setEngineLang } from '../engine/lang';
import { ITEM_BY_ID } from '../engine/items';
import { lang } from './i18n';
import { BLESSING_BY_ID } from '../engine/blessings';
import { POTION_NAME, SUBJECTS, SUMERU_GRADES, TRAININGS } from '../engine/game';
import { GUILD_MISSIONS, GUILD_REWARD_TEXT, LEY_BY_ID, LEY_RARITY_LABEL, MEDAL_NAME } from '../engine/leylines';
import {
  EN_BLESSINGS,
  EN_BONDS,
  EN_CHARS,
  EN_COMBAT,
  EN_ENEMIES,
  EN_ENGINE,
  EN_ITEMS,
  EN_TRIBES,
  EN_GUILD_REWARDS,
  EN_LEY,
  EN_LEY_RARITY,
  EN_MEDAL_NAME,
  EN_MISSIONS,
  EN_POTIONS,
  EN_SUBJECTS,
  EN_SUMERU_GRADES,
  EN_TRAININGS,
} from './i18n-data';

export function applyLanguage() {
  if (lang !== 'en') return;
  setEngineLang('en');
  setEngineDict({ ...EN_COMBAT, ...EN_ENGINE });
  for (const [id, tx] of Object.entries(EN_ENEMIES)) if (TRIBE_ENEMIES[id]) Object.assign(TRIBE_ENEMIES[id], tx);
  for (const [id, tx] of Object.entries(EN_TRIBES)) if (TRIBE_BY_ID[id]) Object.assign(TRIBE_BY_ID[id], tx);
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

  // Líneas Ley, bendiciones, medallas, pociones, misiones y recompensas.
  for (const [id, tx] of Object.entries(EN_LEY)) if (LEY_BY_ID[id]) Object.assign(LEY_BY_ID[id], tx);
  for (const [id, tx] of Object.entries(EN_BLESSINGS)) if (BLESSING_BY_ID[id]) Object.assign(BLESSING_BY_ID[id], tx);
  Object.assign(LEY_RARITY_LABEL, EN_LEY_RARITY);
  Object.assign(MEDAL_NAME, EN_MEDAL_NAME);
  Object.assign(GUILD_REWARD_TEXT, EN_GUILD_REWARDS);
  Object.assign(POTION_NAME, EN_POTIONS);
  Object.assign(TRAININGS, EN_TRAININGS);
  Object.assign(SUBJECTS, EN_SUBJECTS);
  for (const m of GUILD_MISSIONS) if (EN_MISSIONS[m.id]) m.text = EN_MISSIONS[m.id];
  SUMERU_GRADES.splice(0, SUMERU_GRADES.length, ...EN_SUMERU_GRADES);
  // Objetos: nombre, y la descripción a partir de sus estadísticas y su habilidad.
  const STAT_EN: Record<string, string> = {
    atkSpeed: 'ATK SPD',
    def: 'DEF',
    cdr: 'Skill CD reduction',
    em: 'Elemental Mastery',
    hp: 'HP',
    atk: 'ATK',
    crit: 'CRIT Rate and CRIT DMG',
    heal: 'Healing Bonus',
  };
  for (const [id, tx] of Object.entries(EN_ITEMS)) {
    const it = ITEM_BY_ID[id];
    if (!it) continue;
    it.name = tx.name;
    if (tx.desc) it.desc = tx.desc;
    else {
      const stats = Object.entries(it.stats)
        .map(([k, v]) => `+${Math.round(v! * 100)}% ${STAT_EN[k]}`)
        .join(', ');
      it.desc = `${stats}. ${tx.ability ?? ''}`;
    }
  }
}
