import { CHARACTERS, getChar } from './data';

export interface BondDef {
  id: string;
  name: string;
  thresholds: number[];
  /** Descripción corta de cada escalón, en el mismo orden que thresholds. */
  tiers: string[];
  /** Si es false, el lazo se muestra pero todavía no tiene efecto en esta versión. */
  implemented: boolean;
  note?: string;
}

/** Valores de cada lazo. Edita aquí para balancear. */
export const BOND_VALUES = {
  mondstadt: { atkSpeed: [0.1, 0.2, 0.35], skillCdr: [0.05, 0.1, 0.15] },
  liyue: { mora: [1, 1, 2], def: [0.05, 0.08, 0.12] },
  fontaine: { hp: [0.2, 0.3, 0.4] },
  favonius: { atk: [0.2, 0.5] },
  hexerei: { hp: [0.1, 0.2, 0.3] },
  adeptus: {
    yanfei: { atk: [0.1, 0.2, 0.3, 0.4] },
    ganyu: { skillDmg: [0.2, 0.3, 0.4, 0.6], skillCd: [2, 4, 6, 8] },
    xiao: { moveSpeed: [0.1, 0.2, 0.3, 0.4] },
    zhongli: { def: [0.1, 0.15, 0.2, 0.3] },
  } as Record<string, Record<string, number[]>>,
  mellizos: { enemyDmgTaken: [0.2] },
  errante: {
    mult: [1, 1.1, 1.25, 1.5],
    perMember: {
      chevreuse: { overloadDmg: 0.15 },
      clorinde: { normalDmg: 0.15 },
      yelan: { energyRecharge: 0.2 }, // sin energía en este combate: se convierte en menos enfriamiento
      kazuha: { swirlDmg: 0.15 },
      jahoda: { em: 20 },
      mona: { enemyDmgTaken: 0.1 },
      skirk: { critRate: 0.2 },
      trotamundos: { atkSpeed: 0.15 },
      nicole: { atk: 0.25 },
      sandrone: { critDmg: 0.3 },
    } as Record<string, Record<string, number>>,
  },
  boreas: { slow: 0.25, duration: 10 },
  iudex: { hpPerKill: 0.01, max: 0.4 },
};

export const BONDS: BondDef[] = [
  { id: 'mondstadt', name: 'Mondstadt', thresholds: [2, 3, 4], tiers: ['+10% vel. ataque, −5% enfriamiento', '+20% vel. ataque, −10% enfriamiento', '+35% vel. ataque, −15% enfriamiento'], implemented: true },
  { id: 'liyue', name: 'Liyue', thresholds: [2, 3, 4], tiers: ['+1 Mora por nodo, +5% defensa', '+1 Mora por nodo, +8% defensa', '+2 Mora por nodo, +12% defensa'], implemented: true },
  { id: 'fontaine', name: 'Fontaine', thresholds: [2, 3, 4], tiers: ['+20% vida', '+30% vida', '+40% vida'], implemented: true, note: 'Furina por racha: próximamente.' },
  { id: 'favonius', name: 'Caballeros de Favonius', thresholds: [2, 4], tiers: ['+20% ataque', '+50% ataque'], implemented: true, note: 'Pociones de Sucrose: próximamente.' },
  { id: 'hexerei', name: 'Hexerei', thresholds: [2, 3, 4], tiers: ['+10% vida', '+20% vida', '+30% vida'], implemented: true, note: 'Habilidades Hexerei: próximamente.' },
  { id: 'adeptus', name: 'Adeptus', thresholds: [1, 2, 3, 4], tiers: ['Bono 1 al elegido', 'Bono 2 al elegido', 'Bono 3 al elegido', 'Bono 4 al elegido'], implemented: true },
  { id: 'mellizos', name: 'Mellizos Mágicos', thresholds: [2], tiers: ['Enemigos reciben +20% de daño'], implemented: true, note: 'Arlecchino: próximamente.' },
  { id: 'errante', name: 'Errante', thresholds: [1, 2, 3, 4], tiers: ['Bonos ×100%', 'Bonos ×110%', 'Bonos ×125%', 'Bonos ×150%'], implemented: true },
  { id: 'gremio', name: 'Gremio de Aventureros', thresholds: [1, 2, 3, 4], tiers: ['Misiones nivel 1', 'Misiones nivel 2', 'Misiones nivel 3', 'Misiones nivel 4'], implemented: true, note: 'Elige una misión de tu escalón; solo avanza y se completa mientras el escalón esté activo.' },
  { id: 'boreas', name: 'Caballero de Boreas', thresholds: [1], tiers: ['Bajo 50% de vida, Andrius ralentiza 25% a los enemigos por 10 s'], implemented: true },
  { id: 'iudex', name: 'Iudex', thresholds: [1], tiers: ['+1% vida por enemigo derrotado (máx. 40%)'], implemented: true },
];

export const BOND_BY_ID: Record<string, BondDef> = Object.fromEntries(BONDS.map((b) => [b.id, b]));

export function bondMembers(bondId: string): string[] {
  return CHARACTERS.filter((c) => c.bonds.includes(bondId)).map((c) => c.id);
}

export interface ActiveBond {
  def: BondDef;
  count: number;
  /** Índice del escalón alcanzado (−1 si no llega al primero). */
  level: number;
}

/**
 * Cuenta personajes distintos en el campo por lazo.
 * extra: lazos de medallas equipadas, por personaje.
 */
export function computeBonds(fieldCharIds: string[], extra: Record<string, string[]> = {}): ActiveBond[] {
  const unique = [...new Set(fieldCharIds)];
  const counts: Record<string, number> = {};
  for (const id of unique) for (const b of new Set([...getChar(id).bonds, ...(extra[id] ?? [])])) counts[b] = (counts[b] ?? 0) + 1;
  return Object.entries(counts)
    .filter(([id]) => BOND_BY_ID[id])
    .map(([id, count]) => {
      const def = BOND_BY_ID[id];
      let level = -1;
      def.thresholds.forEach((t, i) => {
        if (count >= t) level = i;
      });
      return { def, count, level };
    })
    .sort((a, b) => b.level - a.level || b.count - a.count);
}

export function bondLevel(bonds: ActiveBond[], id: string): number {
  const b = bonds.find((x) => x.def.id === id);
  return b && b.def.implemented ? b.level : -1;
}
