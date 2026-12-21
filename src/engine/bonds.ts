import { L } from './lang';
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
  hexerei: { chosen: 2, bonus: [0.1, 0.15, 0.2] },
  natlan: { dmg: [0.1, 0.15, 0.2], nightsoul: 25, medalCdr: 0.15 },
  nodkrai: { atk: [0.2, 0.4], refreshDiscount: [0, 1] },
  trilunar: { bonus: 0.25 },
  crecimiento: { combatsPerStar: 3 },
  adeptus: {
    yanfei: { atk: [0.1, 0.2, 0.3, 0.4] },
    ganyu: { skillDmg: [0.2, 0.3, 0.4, 0.6], skillCd: [2, 4, 6, 8] },
    xiao: { evade: [0.1, 0.2, 0.3, 0.4] },
    zhongli: { def: [0.1, 0.15, 0.2, 0.3] },
  } as Record<string, Record<string, number[]>>,
  mellizos: { enemyDmgTaken: [0.2] },
  errante: {
    mult: [1, 1.1, 1.25, 1.5],
    perMember: {
      clorinde: { normalDmg: 0.15 },
      yelan: { energyRecharge: 0.2 }, // sin energía en este combate: se convierte en menos enfriamiento
      kazuha: { swirlDmg: 0.15 },
      jahoda: { em: 20 },
      mona: { enemyDmgTaken: 0.1 },
      skirk: { critRate: 0.2 },
      trotamundos: { atkSpeed: 0.15 },
      nicole: { atk: 0.25 },
      sandrone: { critDmg: 0.3 },
      lohen: { execute: 0.05 },
    } as Record<string, Record<string, number>>,
  },
  boreas: { slow: 0.25, duration: 10 },
  gremio: { atk: [0.1, 0.2, 0.4, 0.6], def: [0.05, 0.1, 0.15, 0.3] },
  inazuma: { interval: [10, 9, 7], hpPct: [0.01, 0.015, 0.025] },
  sumeru: { points: [2, 4, 5], atk: [0.15, 0.25, 0.45] },
  yokai: { perCombat: [0.02, 0.03, 0.04, 0.05], max: 0.4 },
  rescate: { atk: [0.1, 0.15, 0.2], combatsForNahida: 2 },
  gang: { heal: 0.05, dmgPct: 0.01, duration: 20 },
  arconte: { enemyHp: [0.08, 0.15, 0.22, 0.3] },
  iudex: { hpPerKill: 0.01, max: 0.4 },
  zhongliExecute: [0.05, 0.1, 0.15, 0.3],
  viajero: {
    regions: {
      mondstadt: 'Anemo',
      liyue: 'Geo',
      inazuma: 'Electro',
      sumeru: 'Dendro',
      fontaine: 'Hydro',
      natlan: 'Pyro',
    } as Record<string, string>,
  },
  mascarada: {
    pneumaHp: 0.2,
    healPct: 0.05,
    healEvery: 7,
    ousiaMax: 0.4,
    ousiaPerHit: 0.04,
    furinaWins: 5,
  },
  profesora: {
    combats: 2,
    gains: {
      dureza: 0.05,
      fragilidad: 0.05,
      destreza: 0.1,
      fuerza: 0.1,
    } as Record<string, number>,
  },
  mecanica: { mult: [1, 2, 3] },
  pociones: { perCombat: [1, 2], specialChance: 0.2, alquimiaMult: 2 },
};

/** Bono Adeptus de un personaje en un nivel del lazo (0-3). */
export function adeptusBonusText(id: string, level: number): string {
  const v = BOND_VALUES.adeptus[id];
  if (!v) return '';
  const pct = (k: string) => `${Math.round(v[k][level] * 100)}%`;
  const parts: string[] = [];
  if (v.atk) parts.push(L(`+${pct('atk')} de ataque`, `+${pct('atk')} ATK`));
  if (v.def) parts.push(L(`+${pct('def')} de defensa`, `+${pct('def')} DEF`));
  if (v.skillDmg) parts.push(L(`+${pct('skillDmg')} de daño de habilidad`, `+${pct('skillDmg')} Elemental Skill DMG`));
  if (v.skillCd) parts.push(L(`−${v.skillCd[level]} s de enfriamiento de habilidad`, `−${v.skillCd[level]} s Elemental Skill CD`));
  if (v.evade) parts.push(L(`${pct('evade')} de evasión`, `${pct('evade')} evasion`));
  return parts.join(L(' y ', ' and '));
}

const ADEPTUS_NAMES: Record<string, string> = { yanfei: 'Yanfei', ganyu: 'Ganyu', xiao: 'Xiao', zhongli: 'Zhongli' };
export function adeptusTierText(level: number): string {
  return Object.keys(BOND_VALUES.adeptus)
    .map((id) => `${ADEPTUS_NAMES[id] ?? id} ${adeptusBonusText(id, level)}`)
    .join(' · ');
}

export const BONDS: BondDef[] = [
  {
    id: 'mondstadt',
    name: 'Mondstadt',
    thresholds: [2, 3, 4],
    tiers: ['+10% vel. ataque, −5% enfriamiento', '+20% vel. ataque, −10% enfriamiento', '+35% vel. ataque, −15% enfriamiento'],
    implemented: true,
  },
  {
    id: 'liyue',
    name: 'Liyue',
    thresholds: [2, 3, 4],
    tiers: ['+1 Mora por nodo, +5% defensa', '+1 Mora por nodo, +8% defensa', '+2 Mora por nodo, +12% defensa'],
    implemented: true,
  },
  {
    id: 'fontaine',
    name: 'Fontaine',
    thresholds: [2, 3, 4],
    tiers: ['+20% vida', '+30% vida', '+40% vida'],
    implemented: true,
    note: 'Con 3 o más activo, 5 victorias seguidas traen a Furina (Tier 2).',
  },
  {
    id: 'favonius',
    name: 'Caballeros de Favonius',
    thresholds: [2, 4],
    tiers: ['+20% ataque; Sucrose crea 1 poción tras cada combate', '+50% ataque; 2 pociones, que pueden ser Duplicadora o Prohibida'],
    implemented: true,
    note: 'Arrastra una poción a un personaje para que la tome en el siguiente combate (una por personaje y nodo).',
  },
  {
    id: 'hexerei',
    name: 'Hexerei',
    thresholds: [2, 3, 4],
    tiers: ['2 elegidos: habilidad Hexerei y +10% ataque y Maestría Elemental', '+15%', '+20%'],
    implemented: true,
    note: 'Eliges 2 personajes Hexerei (se pueden cambiar).',
  },
  {
    id: 'adeptus',
    name: 'Adeptus',
    thresholds: [1, 2, 3, 4],
    tiers: [0, 1, 2, 3].map((l) => `Al elegido: ${adeptusTierText(l)}`),
    implemented: true,
    note: 'Eliges un Adeptus del campo; solo él recibe su bono.',
  },
  {
    id: 'mellizos',
    name: 'Mellizos Mágicos',
    thresholds: [2],
    tiers: ['Enemigos reciben +20% de daño; tras un combate llega Arlecchino (una vez)'],
    implemented: true,
    note: 'Arlecchino no se vende, ocupa un espacio Off-Field y se va si se rompe el lazo.',
  },
  {
    id: 'errante',
    name: 'Errante',
    thresholds: [1, 2, 3, 4],
    tiers: ['Bonos ×100%', 'Bonos ×110%', 'Bonos ×125%', 'Bonos ×150%'],
    implemented: true,
  },
  {
    id: 'gremio',
    name: 'Gremio de Aventureros',
    thresholds: [1, 2, 3, 4],
    tiers: [
      'Misiones nivel 1 · hasta +10% ataque y +5% defensa',
      'Misiones nivel 2 · hasta +20% ataque y +10% defensa',
      'Misiones nivel 3 · hasta +40% ataque y +15% defensa',
      'Misiones nivel 4 · hasta +60% ataque y +30% defensa',
    ],
    implemented: true,
    note: 'Una misión por escalón; solo avanza y se completa mientras ese escalón esté activo. El bono de ataque y defensa es solo para los miembros del Gremio: cada misión completada da una parte igual del máximo del escalón activo.',
  },
  {
    id: 'inazuma',
    name: 'Inazuma',
    thresholds: [2, 3, 4],
    tiers: ['Cada 10 s un rayo quita 1% de vida máxima a un enemigo', 'Cada 9 s, 1,5%', 'Cada 7 s, 2,5%'],
    implemented: true,
    note: 'Contra élites y jefes, un cuarto.',
  },
  {
    id: 'sumeru',
    name: 'Sumeru',
    thresholds: [2, 3, 4],
    tiers: ['+15% ataque, 2 puntos de Calificación por combate', '+25% ataque, 4 puntos', '+45% ataque, 5 puntos'],
    implemented: true,
    note: 'Puntos ×2 si ganas. Cada 10 puntos sube un grado con recompensa.',
  },
  {
    id: 'yokai',
    name: 'Yokai',
    thresholds: [1, 2, 3, 4],
    tiers: ['El elegido gana +2% ataque y vida por combate', '+3% por combate', '+4% por combate', '+5% por combate'],
    implemented: true,
    note: 'Permanente, máx. +40%. La elección se cambia una vez por Plano y el bono pasa al nuevo elegido.',
  },
  {
    id: 'rescate',
    name: 'Rescate a Kusanali',
    thresholds: [1, 2, 3],
    tiers: ['+10% ataque', '+15% ataque', '+20% ataque; 2 combates juntos los tres dan a Nahida'],
    implemented: true,
  },
  {
    id: 'arconte',
    name: 'Arconte',
    thresholds: [1, 2, 3, 4],
    tiers: ['Enemigos empiezan con 8% menos vida', '15% menos', '22% menos', '30% menos'],
    implemented: true,
    note: 'La mitad contra jefes.',
  },
  {
    id: 'gang',
    name: 'Arataki Gang',
    thresholds: [1],
    tiers: ['Kuki Shinobu cura 5% a Itto y hace daño Electro igual al 1% de su vida cada segundo durante 20 s'],
    implemented: true,
  },
  {
    id: 'natlan',
    name: 'Natlan',
    thresholds: [2, 3, 4],
    tiers: ['+10% daño a los de Natlan', '+15% daño', '+20% daño'],
    implemented: true,
    note: 'Los de Natlan empiezan cada combate en modo Nightsoul (25 s).',
  },
  {
    id: 'nodkrai',
    name: 'Nod Krai',
    thresholds: [2, 4],
    tiers: ['Reacciones lunares; +20% ataque a los de Nod Krai', '+40% ataque; refrescar cuesta 1 Mora menos'],
    implemented: true,
    note: 'Electrocargado, Florecimiento y Cristalización con Hydro pasan a ser lunares.',
  },
  {
    id: 'trilunar',
    name: 'Autoridad Tri-Lunar',
    thresholds: [1],
    tiers: ['Al inicio de cada nodo, +25% ataque, vida y defensa a un aliado al azar'],
    implemented: true,
  },
  {
    id: 'crecimiento',
    name: 'Arconte en Crecimiento',
    thresholds: [1],
    tiers: ['Mavuika sube una estrella cada 3 combates; a 5★ gana el lazo Arconte'],
    implemented: true,
  },
  {
    id: 'viajero',
    name: 'Viajero',
    thresholds: [1],
    tiers: ['Elige región: se une a ese lazo y cambia de elemento y de kit'],
    implemented: true,
  },
  {
    id: 'mascarada',
    name: 'Mascarada',
    thresholds: [1],
    tiers: ['Furina elige Fontaine (Arkhe Pneuma) o Arconte (Arkhe Ousia)'],
    implemented: true,
    note: 'Pneuma: +20% vida al equipo y curas. Ousia: el salón ataca y el equipo gana hasta +40% de daño.',
  },
  {
    id: 'profesora',
    name: 'Profesora',
    thresholds: [1],
    tiers: ['Skirk entrena a un estudiante: cada 2 combates juntos, ambos ganan el bono del entrenamiento'],
    implemented: true,
    note: 'Dureza +5% defensa, Fragilidad +5% crítico, Destreza +10% daño crítico, Fuerza +10% ataque. Se cambia tras completar uno.',
  },
  {
    id: 'mecanica',
    name: 'Mecánica',
    thresholds: [1],
    tiers: ['Fagio completa su asignatura al final de cada combate (×2 en Tier 2, ×3 en Tier 3)'],
    implemented: true,
    note: 'Hora del Té 2 de vida · Cálculos 2 Mora · Procrastinación 2 refrescadas · Mejoramiento +5% crítico y daño crítico de Sandrone.',
  },
  {
    id: 'red',
    name: 'Red de Inteligencia del Norte',
    thresholds: [1],
    tiers: ['Nefer se une a Sumeru o Nod Krai, el que tenga más miembros'],
    implemented: true,
  },
  {
    id: 'boreas',
    name: 'Caballero de Boreas',
    thresholds: [1],
    tiers: ['Bajo 50% de vida, Varka invoca a Andrius hasta el final del combate: ralentiza 25% a los enemigos y hace 110% de daño Cryo cada 3 s'],
    implemented: true,
  },
  {
    id: 'iudex',
    name: 'Iudex',
    thresholds: [1],
    tiers: ['Neuvillette gana +1% de vida por enemigo derrotado (permanente, máx. 40%)'],
    implemented: true,
  },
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
/** Lazos únicos: no son de región ni de facción (siguen activos con Trueque Básico). */
export const UNIQUE_BOND_IDS = ['boreas', 'gang', 'iudex', 'crecimiento', 'trilunar', 'red', 'viajero', 'mascarada', 'profesora', 'mecanica'];

export function computeBonds(fieldCharIds: string[], extra: Record<string, string[]> = {}, onlyUnique = false): ActiveBond[] {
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
      // Trueque Básico: los lazos de región y facción no se activan.
      if (onlyUnique && !UNIQUE_BOND_IDS.includes(id)) level = -1;
      return { def, count, level };
    })
    .sort((a, b) => b.level - a.level || b.count - a.count);
}

export function bondLevel(bonds: ActiveBond[], id: string): number {
  const b = bonds.find((x) => x.def.id === id);
  return b && b.def.implemented ? b.level : -1;
}

/** Texto del bono que cada Errante da a todo el equipo (enciclopedia). */
export function erranteBonusText(id: string): string {
  const b = BOND_VALUES.errante.perMember[id];
  if (!b) return '';
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const label: Record<string, (v: number) => string> = {
    overloadDmg: (v) => L(`+${pct(v)} de daño de Sobrecarga`, `+${pct(v)} Overloaded DMG`),
    normalDmg: (v) => L(`+${pct(v)} de daño de ataque normal`, `+${pct(v)} Normal Attack DMG`),
    energyRecharge: (v) =>
      L(`+${pct(v)} de recarga de energía (las habilidades se recargan más rápido)`, `+${pct(v)} Energy Recharge (abilities recharge faster)`),
    swirlDmg: (v) => L(`+${pct(v)} de daño de Torbellino`, `+${pct(v)} Swirl DMG`),
    em: (v) => L(`+${v} de Maestría Elemental`, `+${v} Elemental Mastery`),
    enemyDmgTaken: (v) => L(`los enemigos reciben +${pct(v)} de daño`, `enemies take +${pct(v)} DMG`),
    critRate: (v) => L(`+${pct(v)} de probabilidad de crítico`, `+${pct(v)} CRIT Rate`),
    critDmg: (v) => L(`+${pct(v)} de daño crítico`, `+${pct(v)} CRIT DMG`),
    atkSpeed: (v) => L(`+${pct(v)} de velocidad de ataque`, `+${pct(v)} ATK SPD`),
    atk: (v) => L(`+${pct(v)} de ataque`, `+${pct(v)} ATK`),
    execute: (v) => L(`ejecuta a los enemigos normales con menos del ${pct(v)} de vida`, `executes normal enemies below ${pct(v)} HP`),
  };
  return Object.entries(b)
    .map(([k, v]) => label[k]?.(v) ?? `${k} ${v}`)
    .join(', ');
}
