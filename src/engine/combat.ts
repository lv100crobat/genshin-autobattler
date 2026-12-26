import { L, tx } from './lang';
import {
  BASE_CRIT_DMG,
  BASE_CRIT_RATE,
  BASE_EM,
  BASE_STATS,
  CHARGED_COST,
  NEUVILLETTE_HP_SCALING,
  PERCENT_HP_VS_ELITE,
  REVIVE_HP,
  REVIVE_TIME_PENALTY,
  ROLE_MODS,
  STAMINA_MAX,
  STAMINA_REGEN,
  TIER_MULT,
} from './config';
import { BOND_VALUES, bondLevel, computeBonds } from './bonds';
import { getChar } from './data';
import { type EnemyDef, TRIBE_ENEMIES } from './enemies';
import { itemStats } from './items';
import { KITS, type Kit } from './kits';
import type { RunMods } from './leylines';
import { Rng } from './rng';
import type { CharacterDef, Element, Role, Tier, Zone } from './types';

export interface CombatAllyInput {
  charId: string;
  tier: Tier;
  zone: Zone;
  /** Lazos extra por medallas equipadas (y el lazo elegido por Nefer). */
  extraBonds?: string[];
  /** Bonos permanentes (Yokai) o del nodo (Tri-Lunar): fracción de ataque, vida y defensa. */
  permAtk?: number;
  permHp?: number;
  permDef?: number;
  /** Rareza efectiva si cambia (Mavuika al crecer). */
  rarity?: CharacterDef['rarity'];
  /** Elegido de Hexerei: desbloquea su habilidad Hexerei. */
  hexerei?: boolean;
  /** Iudex: vida extra ya acumulada en combates anteriores. */
  iudexStart?: number;
  /** Maestría Elemental extra plana (Canción Lunar). */
  emBonus?: number;
  /** Bono de daño permanente (Resplandor Ascendente). */
  dmgBonus?: number;
  /** Deserción: pierde sus lazos. */
  deserter?: boolean;
  /** Velocidad de ataque extra (Carassius Auratus). */
  atkSpeedBonus?: number;
  /** Elemento propio si cambia (Viajero según su región). */
  element?: Element;
  /** Modo de Furina (Mascarada). */
  furinaMode?: 'pneuma' | 'ousia';
  /** Poción de Sucrose tomada para este combate y su multiplicador (Alquimia++). */
  potion?: string;
  potionMult?: number;
  /** Bonos permanentes de probabilidad y daño crítico (Profesora, Mecánica). */
  permCritRate?: number;
  permCritDmg?: number;
  /** Objetos equipados (items.ts) y Set de Artefactos (3 avanzados: +10% a todo). */
  items?: string[];
  setArtifacts?: boolean;
}

export interface AllyStats {
  maxHp: number;
  atk: number;
  def: number;
  critRate: number;
  critDmg: number;
  atkSpeed: number;
  /** Multiplica los enfriamientos de habilidad (1 = sin cambio). */
  skillCdMult: number;
  /** Segundos que se restan al enfriamiento de la habilidad. */
  skillCdFlat: number;
  burstCdMult: number;
  normalDmg: number;
  skillDmg: number;
  em: number;
  evade: number;
  adeptusChosen: boolean;
  /** Objetos equipados y amplificación de curación recibida. */
  items: string[];
  healBonus: number;
}

export interface TeamMods {
  inazuma: number;
  natlan: number;
  /** Reacciones lunares (2+ de Nod Krai). */
  lunar: boolean;
  arconte: number;
  gang: boolean;
  overloadDmg: number;
  swirlDmg: number;
  enemyDmgTaken: number;
  boreas: boolean;
  iudex: boolean;
  /** Lohen (Errante): ejecuta enemigos normales bajo este % de vida. */
  execute: number;
  zhongliExecute: number;
}

export interface Ally extends AllyStats {
  key: string;
  index: number;
  charId: string;
  name: string;
  charDef: CharacterDef;
  kit: Kit;
  element: Element;
  role: Role;
  zone: Zone;
  /** Puede usar habilidades en la zona donde está. */
  active: boolean;
  hp: number;
  baseMaxHp: number;
  shield: number;
  attackTimer: number;
  skillTimer: number;
  skillCharges: number;
  burstTimer: number;
  stamina: number;
  normalCount: number;
  imbue: Element | null;
  imbueUntil: number;
  buffs: { stat: 'atkSpeed'; value: number; until: number }[];
  kills: number;
  lastAttacker: Enemy | null;
  flags: Record<string, number | string | boolean | null>;
}

/** Escudo elemental de un enemigo: se rompe con reacciones. */
export interface EnemyShield {
  el: Element;
  hp: number;
  max: number;
  /** Absorbe todo el daño mientras dura (si no, el enemigo recibe daño reducido por `dr`). */
  absorb: boolean;
  /** Reducción de daño mientras dura el escudo. */
  dr: number;
  /** Escudo de cargas: cada reacción quita una (Raskolnikov). */
  charges?: number;
  /** Qué quita una carga: una reacción (por defecto), cualquier golpe o solo las reacciones lunares. */
  chargeOn?: 'reaction' | 'hit' | 'lunar';
  /** Cargas máximas (para la barra). */
  maxCharges?: number;
  /** Al romperse: segundos de aturdimiento y daño extra recibido. */
  stun: number;
  bonus: number;
}

export interface Enemy {
  /** Marca de Nahida (Semilla de Skandha): comparte las reacciones Dendro. */
  nahidaMarkUntil?: number;
  /** Estado de la habilidad del enemigo. */
  st?: Record<string, number | string | string[] | boolean>;
  eshield?: EnemyShield | null;
  stunUntil?: number;
  /** Daño extra recibido hasta `takenUntil`. */
  takenBonus?: number;
  takenUntil?: number;
  /** Probabilidad de evadir golpes. */
  evade?: number;
  /** No recibe daño de este elemento (Slime Iridiscente). */
  immuneEl?: Element | null;
  noFreeze?: boolean;
  /** Elemento de sus ataques. */
  atkEl?: Element | null;
  key: string;
  def: EnemyDef;
  name: string;
  hp: number;
  maxHp: number;
  attackTimer: number;
  aura: Element | null;
  /** Aliado que aplicó el aura (para las reacciones lunares). */
  auraBy: Ally | null;
  auraUntil: number;
  auraLockUntil: number;
  frozenUntil: number;
  frozenSince: number;
  defDownUntil: number;
  /** Ruptura: −30% de defensa hasta este momento. */
  ruptureUntil: number;
  /** Petrificación de Zhongli: no actúa hasta este momento. */
  petrifiedUntil: number;
  resShred: number;
  resShredUntil: number;
  quickenUntil: number;
  element?: Element;
  phased: boolean;
  alive: boolean;
  elite: boolean;
}

/** Marca de los Acechadores: % de vida máxima por segundo y duración. */
const MARKS: Record<string, { pct: number; dur: number }> = {
  criaAcechador: { pct: 0.01, dur: 4 },
  acechador: { pct: 0.03, dur: 4 },
  rey: { pct: 0.01, dur: 5 },
};

interface Ticker {
  owner: Ally;
  interval: number;
  timer: number;
  until: number;
  fn: () => void;
}

interface Taunt {
  name: string;
  hp: number;
  until: number;
  onEnd?: () => void;
  ended: boolean;
}

interface Dot {
  owner: Ally;
  target: Enemy;
  perSecond: number;
  until: number;
  timer: number;
  burning: boolean;
}

export type HitKind = 'normal' | 'charged' | 'skill' | 'burst' | 'passive';

export interface HitOpts {
  kind: HitKind;
  /** false = hace daño elemental sin aplicar el elemento (sin reacción). */
  apply?: boolean;
  /** Contra élites y jefes hace un cuarto (Alice de Klee). */
  quarterVsElite?: boolean;
}

export interface CombatRewards {
  mora: number;
  refreshes: number;
  units: string[];
}

/** Lo que las habilidades pueden usar durante el combate. */
export interface CombatCtx {
  readonly t: number;
  rng: Rng;
  allies: Ally[];
  enemies: Enemy[];
  front(): Enemy | undefined;
  random(): Enemy | undefined;
  hit(a: Ally, target: Enemy | undefined, mult: number, el: Element | null, opts: HitOpts): void;
  aoe(a: Ally, mult: number, el: Element | null, opts: HitOpts): void;
  aura(a: Ally, target: Enemy, el: Element): void;
  every(owner: Ally, interval: number, duration: number, fn: () => void, firstDelay?: number): { until: number };
  heal(target: Ally, amount: number): void;
  selfDamage(a: Ally, amount: number): void;
  taunt(name: string, hp: number, duration: number, onEnd?: () => void, owner?: Ally): void;
  log(text: string): void;
  /** Muestra una invocación en la animación (no cambia las reglas). */
  token(owner: Ally, label: string, duration: number): void;
  team: {
    cryoOnFieldBonusUntil: number;
    overloadBonusUntil: number;
    burningBonusUntil: number;
    emBuff: number;
    emBuffUntil: number;
    crystals: number;
    pyronadoOwner: Ally | null;
    /** Aliado rodeado por el Pyronado: el primero On-Field. */
    pyronadoTarget: Ally | null;
    pyronadoUntil: number;
    firstAttackHooks: (() => void)[];
    lyneyMark: { target: Enemy; stacks: number } | null;
    /** Cáliz Dorado de Nilou: núcleos más rápidos y fuertes. */
    nilouBloom: boolean;
    /** Ataques coordinados con cada ataque normal del primer aliado On-Field. */
    leadAttackHooks: ((target: Enemy) => void)[];
    /** Se llaman tras cada reacción (elementos que participaron). */
    reactionHooks: ((els: Element[]) => void)[];
    /** Definitiva de Columbina: +25% de daño de reacciones lunares hasta este momento. */
    lunarBonusUntil: number;
    /** Mascarada (Ousia): bono de daño del equipo acumulado por Furina. */
    fanfare: number;
    /** Presagio de Mona: los enemigos reciben +20% de daño hasta este momento. */
    omenUntil: number;
    /** Zhongli como Adeptus elegido: probabilidad de ejecutar al petrificar. */
    zhongliExecute: number;
  };
  rewards: CombatRewards;
  /** Daño directo (no escala con el ataque). */
  rawHit(a: Ally, target: Enemy | undefined, amount: number, el: Element | null, trueDmg?: boolean): void;
  /** Maestría Elemental actual. */
  em(a: Ally): number;
  /** Derrota a un enemigo (ejecución). */
  execute(a: Ally, target: Enemy): void;
}

export interface CombatFrame {
  t: number;
  timeLimit: number;
  allies: {
    key: string;
    hp: number;
    maxHp: number;
    shield: number;
    skill: number;
    burst: number;
  }[];
  enemies: { key: string; hp: number; maxHp: number; aura: Element | null; shield?: number; shieldEl?: Element; stunned?: boolean; immune?: boolean }[];
}

/** Eventos con tiempo exacto para animar el combate. No afectan las reglas. */
export type FxEvent =
  | {
      t: number;
      type: 'dmg';
      src: string;
      tgt: string;
      amount: number;
      el: Element | null;
      crit: boolean;
      kind: HitKind | 'reaction' | 'dot';
    }
  | {
      t: number;
      type: 'react';
      src: string;
      tgt: string;
      name: string;
      el: Element;
    }
  | {
      t: number;
      type: 'status';
      tgt: string;
      status: 'freeze' | 'burn' | 'quicken' | 'cloud';
      dur: number;
    }
  | { t: number; type: 'statusEnd'; tgt: string; status: 'quicken' | 'freeze' }
  | { t: number; type: 'hurt'; src: string; tgt: string; amount: number }
  | { t: number; type: 'heal'; tgt: string; amount: number }
  | { t: number; type: 'cast'; src: string; ability: 'skill' | 'burst' }
  | { t: number; type: 'revive'; tgt: string; free?: boolean }
  | { t: number; type: 'kill'; tgt: string }
  | {
      t: number;
      type: 'token';
      id: string;
      owner: string;
      label: string;
      el: Element;
      until: number;
      taunt: boolean;
    }
  | { t: number; type: 'tokenEnd'; id: string };

export interface CombatEvent {
  t: number;
  text: string;
}

export interface CombatResult {
  won: boolean;
  completion: number;
  duration: number;
  timeLimit: number;
  revives: number;
  frames: CombatFrame[];
  events: CombatEvent[];
  allyInfo: {
    key: string;
    charId: string;
    name: string;
    element: Element;
    zone: Zone;
    tier: Tier;
    /** Estrellas actuales si no son las de su rareza (Mavuika creciendo). */
    stars?: number;
    active: boolean;
    kills: number;
  }[];
  enemyInfo: {
    key: string;
    name: string;
    element?: Element;
    boss: boolean;
    elite: boolean;
  }[];
  damageByAlly: Record<string, number>;
  rewards: CombatRewards;
  fx: FxEvent[];
}

const DT = 0.1;
const FRAME_EVERY = 0.5;
const AURA_DURATION = 6;

/** Estadísticas finales de cada aliado con Tier y lazos aplicados. */
/**
 * Ajustes de balance por personaje: los que solo van Off-Field hacen +50% de daño;
 * Clorinde, −15%.
 */
const charDmgMult = (a: { charId: string; charDef: CharacterDef }) => {
  let m = a.charDef.zones.length === 1 && a.charDef.zones[0] === 'off' ? 1.5 : 1;
  if (a.charId === 'clorinde') m *= 0.85;
  return m;
};

/** Definición del personaje; con Deserción, sin lazos. */
const charFor = (a: CombatAllyInput) => (a.deserter ? { ...getChar(a.charId), bonds: [] as string[] } : getChar(a.charId));

export function buildTeam(allies: CombatAllyInput[], adeptusChoice: string | null, run: RunMods = {}): { stats: AllyStats[]; mods: TeamMods } {
  const charIds = allies.filter((a) => !a.deserter).map((a) => a.charId);
  const extra: Record<string, string[]> = {};
  for (const a of allies) if (a.extraBonds?.length && !a.deserter) extra[a.charId] = [...(extra[a.charId] ?? []), ...a.extraBonds];
  const bonds = computeBonds(charIds, extra, !!run.trueque);
  const firstOn = allies.findIndex((a) => a.zone === 'on');
  const inversion = !!run.inversionEco && allies.length > 0 && allies.every((a) => getChar(a.charId).rarity <= 2);
  const ultimatum = !!run.ultimatum && allies.length >= 2 && new Set(allies.map((a) => getChar(a.charId).element)).size === 1;
  // Decreto Sakoku: equipo formado solo por personajes de Inazuma.
  const sakoku = !!run.sakoku && allies.length > 0 && allies.every((a) => getChar(a.charId).bonds.includes('inazuma') || !!a.extraBonds?.includes('inazuma'));
  const liyueMult = run.contratos ? 2 : 1;
  const lvl = (id: string) => bondLevel(bonds, id);
  const present = new Set(charIds);

  const errLvl = lvl('errante');
  const errMult = errLvl >= 0 ? BOND_VALUES.errante.mult[errLvl] : 0;
  const err: Record<string, number> = {};
  if (errLvl >= 0) {
    for (const id of present) {
      const bonus = BOND_VALUES.errante.perMember[id];
      if (bonus) for (const [k, v] of Object.entries(bonus)) err[k] = (err[k] ?? 0) + v * errMult;
    }
    // Mercenarios: con exactamente 2 Errantes, los bonos ×1,5.
    if (run.mercenarios && bonds.find((b) => b.def.id === 'errante')?.count === 2) for (const k of Object.keys(err)) err[k] *= 1.5;
  }

  const adeptusLvl = lvl('adeptus');
  const chosen = adeptusLvl >= 0 && adeptusChoice && present.has(adeptusChoice) ? adeptusChoice : null;
  const adeptus = chosen ? BOND_VALUES.adeptus[chosen] : undefined;
  const adeptusVal = (key: string) => (adeptus && adeptus[key] ? adeptus[key][Math.min(adeptusLvl, 3)] : 0);
  // La recarga de energía de los Errantes se convierte en menos enfriamiento (no hay energía en este combate).
  const erCdMult = 1 / (1 + (err.energyRecharge ?? 0));

  // Objetos de equipo: Geomagma Cristalizada (+15% ataque y defensa) y Núcleo de Oceanida (+15% vida).
  const teamItem = (id: string) => allies.filter((x) => x.items?.includes(id)).length;
  const geomagma = teamItem('geomagma') * 0.15;
  const oceanidaTeam = teamItem('oceanida') * 0.15;

  const stats = allies.map((a, idx) => {
    const c = charFor(a);
    const base = BASE_STATS[a.rarity ?? c.rarity];
    const role = ROLE_MODS[c.role];
    const tm = TIER_MULT[a.tier];
    const member = (bond: string) => c.bonds.includes(bond) || !!a.extraBonds?.includes(bond);
    const isChosen = chosen === a.charId;

    let hpBonus = 0;
    let atkBonus = err.atk ?? 0;
    let defBonus = 0;
    let atkSpeed = err.atkSpeed ?? 0;
    let cdr = 0;

    const mon = lvl('mondstadt');
    if (mon >= 0 && member('mondstadt')) {
      atkSpeed += BOND_VALUES.mondstadt.atkSpeed[mon];
      cdr += BOND_VALUES.mondstadt.skillCdr[mon];
    }
    const liy = lvl('liyue');
    if (liy >= 0 && member('liyue')) defBonus += BOND_VALUES.liyue.def[liy] * liyueMult;
    const fon = lvl('fontaine');
    if (fon >= 0 && member('fontaine')) {
      hpBonus += BOND_VALUES.fontaine.hp[fon];
      if (run.draconicas) atkBonus += BOND_VALUES.fontaine.hp[fon];
    }
    const fav = lvl('favonius');
    if (fav >= 0 && member('favonius')) atkBonus += BOND_VALUES.favonius.atk[fav];
    if (isChosen) {
      atkBonus += adeptusVal('atk');
      defBonus += adeptusVal('def');
    }
    // Líneas Ley.
    let emBonus = a.emBonus ?? 0;
    let emMult = 0;
    if (run.carisma && idx === firstOn) atkBonus += 0.2;
    if (run.barbatos && a.zone === 'on') atkSpeed += 0.15;
    if (inversion) {
      atkBonus += 0.1;
      defBonus += 0.1;
      emBonus += 25;
    }
    if (sakoku) atkBonus += 0.1;
    if (ultimatum) {
      atkBonus += 0.4;
      defBonus += 0.4;
    }
    if (run.waltz && a.charId === 'fischl') {
      atkBonus += 0.2;
      atkSpeed += 0.15;
    }
    if (run.forense && a.charId === 'emilie') emBonus += 100;
    // Lazos de Sumeru y Rescate a Kusanali.
    const sum = lvl('sumeru');
    if (sum >= 0 && member('sumeru')) atkBonus += BOND_VALUES.sumeru.atk[sum];
    const res = lvl('rescate');
    if (res >= 0 && member('rescate')) atkBonus += BOND_VALUES.rescate.atk[res];
    // Pociones de Sucrose (Alquimia++ las dobla).
    const pm = a.potionMult ?? 1;
    if (a.potion === 'ataque') atkBonus += 0.2 * pm;
    if (a.potion === 'defensa') defBonus += 0.1 * pm;
    if (a.potion === 'velocidad') atkSpeed += 0.2 * pm;
    atkSpeed += a.atkSpeedBonus ?? 0;
    // Mascarada (Pneuma): +20% de vida al equipo.
    if (allies.some((x) => x.charId === 'furina' && x.furinaMode === 'pneuma')) hpBonus += BOND_VALUES.mascarada.pneumaHp;
    // Yokai / Tri-Lunar: bonos del elegido.
    atkBonus += a.permAtk ?? 0;
    hpBonus += a.permHp ?? 0;
    defBonus += a.permDef ?? 0;
    // Nod Krai: ataque a sus miembros.
    const nod = lvl('nodkrai');
    if (nod >= 0 && member('nodkrai')) atkBonus += BOND_VALUES.nodkrai.atk[nod];
    // Hexerei: los 2 elegidos ganan ataque y Maestría Elemental.
    const hex = lvl('hexerei');
    if (hex >= 0 && a.hexerei && member('hexerei')) {
      atkBonus += BOND_VALUES.hexerei.bonus[hex];
      emMult += BOND_VALUES.hexerei.bonus[hex];
    }

    // Objetos: estadísticas y bonos de equipo.
    const its = a.items ?? [];
    const ist = itemStats(its);
    atkSpeed += ist.atkSpeed;
    defBonus += ist.def + geomagma;
    cdr += ist.cdr;
    emMult += ist.em;
    hpBonus += ist.hp + oceanidaTeam;
    atkBonus += ist.atk + geomagma + (its.includes('phlogiston') ? 0.4 : 0);
    const set = a.setArtifacts ? 1.1 : 1;
    const def = base.def * (1 + defBonus) * set;
    const element = a.element ?? c.element;
    // Pilar de Piedra: si es Geo, gana ataque igual al 70% de su defensa.
    const pilar = its.includes('pilar') && element === 'Geo' ? def * 0.7 : 0;

    return {
      maxHp: Math.round(base.hp * role.hp * tm * (1 + hpBonus) * set),
      atk: ((c.baseAtk ?? base.atk * role.atk) * tm * (1 + atkBonus) + pilar) * set,
      def,
      critRate: (BASE_CRIT_RATE + (err.critRate ?? 0) + (a.permCritRate ?? 0) + ist.crit) * set,
      critDmg: (BASE_CRIT_DMG + (err.critDmg ?? 0) + (a.permCritDmg ?? 0) + ist.crit) * set,
      atkSpeed,
      skillCdMult: Math.max(0.2, 1 - cdr) * erCdMult,
      skillCdFlat: isChosen ? adeptusVal('skillCd') : 0,
      burstCdMult: erCdMult,
      normalDmg: err.normalDmg ?? 0,
      skillDmg: isChosen ? adeptusVal('skillDmg') : 0,
      em: ((c.baseEm ?? BASE_EM) + (err.em ?? 0) + emBonus) * (1 + emMult) * set,
      evade: (isChosen ? adeptusVal('evade') : 0) + (its.includes('tempestad') ? 0.05 : 0),
      adeptusChosen: isChosen,
      items: its,
      healBonus: ist.heal,
    };
  });

  const mel = lvl('mellizos');
  const mods: TeamMods = {
    inazuma: lvl('inazuma'),
    natlan: lvl('natlan'),
    lunar: lvl('nodkrai') >= 0,
    arconte: lvl('arconte'),
    gang: lvl('gang') >= 0,
    overloadDmg: err.overloadDmg ?? 0,
    swirlDmg: err.swirlDmg ?? 0,
    enemyDmgTaken: (mel >= 0 ? BOND_VALUES.mellizos.enemyDmgTaken[0] : 0) + (err.enemyDmgTaken ?? 0),
    boreas: lvl('boreas') >= 0,
    iudex: lvl('iudex') >= 0,
    execute: err.execute ?? 0,
    zhongliExecute: chosen === 'zhongli' ? BOND_VALUES.zhongliExecute[Math.min(adeptusLvl, 3)] : 0,
  };
  return { stats, mods };
}

const REACTION_NAMES: Record<string, string> = {
  vaporize: 'Vaporizar',
  melt: 'Derretir',
  overload: 'Sobrecarga',
  electrocharged: 'Electrocargado',
  superconduct: 'Superconductor',
  freeze: 'Congelar',
  swirl: 'Torbellino',
  crystallize: 'Cristalizar',
  burning: 'Quemadura',
  bloom: 'Florecimiento',
  quicken: 'Aceleración',
  hyperbloom: 'Hiperflorecimiento',
  burgeon: 'Florecimiento ardiente',
  shatter: 'Fragmentación',
};

function reactionOf(trigger: Element, aura: Element): string | null {
  const pair = (a: Element, b: Element) => (trigger === a && aura === b) || (trigger === b && aura === a);
  if (trigger === 'Anemo') return aura === 'Geo' || aura === 'Dendro' ? null : 'swirl';
  if (trigger === 'Geo') return aura === 'Anemo' || aura === 'Dendro' ? null : 'crystallize';
  if (pair('Hydro', 'Pyro')) return 'vaporize';
  if (pair('Pyro', 'Cryo')) return 'melt';
  if (pair('Pyro', 'Electro')) return 'overload';
  if (pair('Hydro', 'Electro')) return 'electrocharged';
  if (pair('Cryo', 'Electro')) return 'superconduct';
  if (pair('Hydro', 'Cryo')) return 'freeze';
  if (pair('Dendro', 'Pyro')) return 'burning';
  if (pair('Dendro', 'Hydro')) return 'bloom';
  if (pair('Dendro', 'Electro')) return 'quicken';
  return null;
}

/** Bono de Maestría Elemental, con las fórmulas de Genshin. */
const amplifyingBonus = (em: number) => (2.78 * em) / (em + 1400);
const transformativeBonus = (em: number) => (16 * em) / (em + 2000);

export function simulateCombat(
  input: CombatAllyInput[],
  enemyDefs: EnemyDef[],
  baseTimeLimit: number,
  seed: number,
  adeptusChoice: string | null = null,
  run: RunMods = {},
): CombatResult {
  const rng = new Rng(seed);
  const { stats, mods } = buildTeam(input, adeptusChoice, run);
  const shenheInTeam = !!run.espirituales && input.some((a) => a.charId === 'shenhe');
  const emilieInTeam = !!run.forense && input.some((a) => a.charId === 'emilie');
  // Wayob Tribal: con el lazo de Natlan activo, Nightsoul dura el doble.
  const nightsoulDur = BOND_VALUES.natlan.nightsoul * (run.wayob && mods.natlan >= 0 ? 2 : 1);

  const allies: Ally[] = input.map((a, i) => {
    const c = charFor(a);
    const s = stats[i];
    const kit = KITS[a.charId] ?? {};
    return {
      ...s,
      maxHp: Math.round(s.maxHp * (1 + (a.iudexStart ?? 0))),
      key: `a${i}`,
      index: i,
      charId: a.charId,
      name: c.name,
      charDef: c,
      kit,
      element: a.element ?? c.element,
      role: c.role,
      zone: a.zone,
      active: c.zones.includes(a.zone) || (!!run.waltz && a.charId === 'fischl'),
      hp: Math.round(s.maxHp * (1 + (a.iudexStart ?? 0))),
      baseMaxHp: s.maxHp,
      shield: 0,
      attackTimer: 0.5 + i * 0.15,
      skillTimer: 1 + i * 0.3,
      skillCharges: 0,
      burstTimer: kit.burstOnce ? 3 : (kit.burstCd ?? 0) * 0.5,
      stamina: STAMINA_MAX,
      normalCount: 0,
      imbue: null,
      imbueUntil: 0,
      buffs: [],
      kills: 0,
      lastAttacker: null,
      flags: {
        // Modo Nightsoul: los de Natlan (o con su medalla) empiezan con 25 s de Phlogiston.
        nightsoulUntil: c.bonds.includes('natlan') || a.extraBonds?.includes('natlan') ? nightsoulDur : -1,
        natlanMedal: !c.bonds.includes('natlan') && !!a.extraBonds?.includes('natlan'),
        hexerei: !!a.hexerei,
        iudexStart: a.iudexStart ?? 0,
        dmgBonus: a.dmgBonus ?? 0,
        lifePotion: a.potion === 'vida',
        potionMult: a.potionMult ?? 1,
        furinaMode: a.furinaMode ?? null,
        prohibida: a.potion === 'prohibida',
      },
    };
  });
  const natlanCount = allies.filter((x) => Number(x.flags.nightsoulUntil) > 0).length;

  const enemies: Enemy[] = enemyDefs.map((d, i) => ({
    key: `e${i}`,
    def: d,
    name: d.name,
    hp: d.hp,
    maxHp: d.hp,
    attackTimer: 1 + i * 0.3,
    aura: d.element && d.element !== 'Anemo' && d.element !== 'Geo' ? d.element : null,
    auraBy: null,
    auraUntil: Infinity,
    auraLockUntil: 0,
    frozenUntil: 0,
    frozenSince: 0,
    defDownUntil: 0,
    ruptureUntil: 0,
    petrifiedUntil: 0,
    resShred: 0,
    resShredUntil: 0,
    quickenUntil: 0,
    element: d.element,
    phased: false,
    alive: true,
    elite: !!(d.elite || d.boss),
  }));

  const tickers: Ticker[] = [];
  const taunts: Taunt[] = [];
  const dots: Dot[] = [];
  const events: CombatEvent[] = [];
  const frames: CombatFrame[] = [];
  const damageByAlly: Record<string, number> = Object.fromEntries(allies.map((a) => [a.key, 0]));
  const reactionCounts: Record<string, number> = {};
  const fx: FxEvent[] = [];
  /** Núcleos Dendro creados por Florecimiento: explotan a los 6 s o reaccionan con Electro/Pyro. */
  const cores: { owner: Ally; at: number; spent: boolean }[] = [];
  let t = 0;
  let timeLimit = baseTimeLimit;
  let revives = 0;
  let slowUntil = -1;
  let boreasUsed = false;
  let animalUsed = false;

  const onField = () => allies.filter((a) => a.zone === 'on');
  const aliveEnemies = () => enemies.filter((e) => e.alive);
  const log = (text: string) => {
    if (events.length < 400) events.push({ t: Math.round(t * 10) / 10, text });
  };
  type FxIn = FxEvent extends infer E ? (E extends FxEvent ? Omit<E, 't'> : never) : never;
  const emit = (e: FxIn) => {
    if (fx.length < 8000) fx.push({ ...e, t: Math.round(t * 100) / 100 } as FxEvent);
  };

  const team: CombatCtx['team'] = {
    cryoOnFieldBonusUntil: -1,
    overloadBonusUntil: -1,
    burningBonusUntil: -1,
    emBuff: 0,
    emBuffUntil: -1,
    crystals: 0,
    pyronadoOwner: null,
    pyronadoTarget: null,
    pyronadoUntil: -1,
    firstAttackHooks: [],
    lyneyMark: null,
    nilouBloom: false,
    leadAttackHooks: [],
    reactionHooks: [],
    lunarBonusUntil: -1,
    fanfare: 0,
    omenUntil: -1,
    zhongliExecute: mods.zhongliExecute,
  };
  const rewards: CombatRewards = { mora: 0, refreshes: 0, units: [] };

  const hasItem = (a: Ally, id: string) => a.items.includes(id);
  let lastReaction: string | null = null;
  let kresnikita = false;
  const baseAtk = (a: Ally) => (a.charId === 'neuvillette' ? a.maxHp * NEUVILLETTE_HP_SCALING : a.atk);
  const emOf = (a: Ally) => a.em + (t < team.emBuffUntil ? team.emBuff : 0) + (t < Number(a.flags.emBonusUntil ?? -1) ? Number(a.flags.emBonus ?? 0) : 0);
  const ELEMENTAL_NORMALS = new Set([
    'yanfei',
    'lauma',
    'mona',
    'trotamundos',
    'neuvillette',
    'yae',
    'klee',
    'citlali',
    'nefer',
    'nicole',
    'columbina',
    'nahida',
    'sandrone',
  ]);
  const atkSpeedOf = (a: Ally) =>
    a.atkSpeed + a.buffs.filter((b) => t < b.until).reduce((s, b) => s + b.value, 0) + (hasItem(a, 'aire_caliente') ? 0.03 * Math.floor(t / 10) : 0);

  const applyRaw = (
    attacker: Ally,
    target: Enemy,
    amount: number,
    meta: {
      el: Element | null;
      crit?: boolean;
      kind: HitKind | 'reaction' | 'dot';
      trueDmg?: boolean;
      lunar?: boolean;
    } = { el: null, kind: 'reaction' },
  ) => {
    if (!target.alive) return;
    // Habilidades de los enemigos: evasión, inmunidad, escudos y reducciones.
    const inc = enemyIncoming(attacker, target, amount, meta);
    if (inc === null) return;
    amount = inc;
    const defMult = (t < target.defDownUntil ? 0.8 : 1) * (t < target.ruptureUntil ? 0.7 : 1);
    const omen = t < team.omenUntil ? 0.2 : 0;
    const dmg = meta.trueDmg ? amount : amount * (100 / (100 + target.def.def * defMult)) * (1 + mods.enemyDmgTaken + omen);
    const dealt = Math.min(target.hp, dmg);
    emit({
      type: 'dmg',
      src: attacker.key,
      tgt: target.key,
      amount: Math.round(dmg),
      el: meta.el,
      crit: !!meta.crit,
      kind: meta.kind,
    });
    target.hp -= dmg;
    damageByAlly[attacker.key] += dealt;
    if (target.hp > 0) enemyAfterDamage(target);
    if (target.def.phaseElement && !target.phased && target.hp < target.maxHp / 2 && target.hp > 0) {
      target.phased = true;
      target.element = target.def.phaseElement;
      target.aura = target.element;
      target.auraUntil = Infinity;
      log(tx('{0} cambia a {1}', target.name, target.element));
    }
    if (target.hp <= 0 && target.def.ability === 'maquinaria' && !target.st?.phase2) {
      enterMachinePhase2(target);
      return;
    }
    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      attacker.kills++;
      onEnemyDeath(target);
      log(tx('{0} derrota a {1}', attacker.name, target.name));
      emit({ type: 'kill', tgt: target.key });
      if (team.lyneyMark?.target === target) team.lyneyMark = null;
      if (mods.iudex && attacker.charId === 'neuvillette') {
        const bonus = Math.min(BOND_VALUES.iudex.max, Number(attacker.flags.iudexStart ?? 0) + attacker.kills * BOND_VALUES.iudex.hpPerKill);
        const newMax = Math.round(attacker.baseMaxHp * (1 + bonus));
        attacker.hp += newMax - attacker.maxHp;
        attacker.maxHp = newMax;
      }
    }
  };

  const transformative = (attacker: Ally, mult: number) => baseAtk(attacker) * mult * (1 + transformativeBonus(emOf(attacker)));

  // ---------- Modo Nightsoul ----------
  const nightsoul = (a: Ally) => t < Number(a.flags.nightsoulUntil ?? -1);
  const xilonenAlly = allies.find((x) => x.charId === 'xilonen' && Number(x.flags.nightsoulUntil) > 0) ?? null;
  // Xilonen: elementos con 2+ personajes (excepto Dendro) y siempre Geo.
  const xilonenEls = new Set<Element>(['Geo']);
  {
    const counts: Partial<Record<Element, number>> = {};
    for (const x of allies) counts[x.element] = (counts[x.element] ?? 0) + 1;
    for (const [el, n] of Object.entries(counts)) if (el !== 'Dendro' && (n ?? 0) >= 2) xilonenEls.add(el as Element);
  }
  const ineffaNightsoul = () => allies.some((x) => x.charId === 'ineffa' && nightsoul(x));

  // ---------- Reacciones lunares ----------
  let lunarCores = 0;
  const neferLunar = allies.some((a) => a.charId === 'nefer');
  const lunarHit = (src: Ally, target: Enemy, amount: number, el: Element, name: string) => {
    if (!target.alive) return;
    const crit = rng.next() < src.critRate;
    const columbina = t < team.lunarBonusUntil ? 1.25 : 1;
    applyRaw(src, target, amount * columbina * (crit ? 1 + src.critDmg : 1), {
      el,
      crit,
      kind: 'reaction',
      lunar: true,
    });
    if (name) emit({ type: 'react', src: src.key, tgt: target.key, name, el });
  };
  /** Daño base lunar: el ataque de los dos personajes de la reacción, menos el 50%. */
  const lunarBase = (a: Ally, b: Ally) => (baseAtk(a) + baseAtk(b)) * 0.5;
  const lunarReaction = (r: string, attacker: Ally, partner: Ally, target: Enemy, el: Element, aura: Element): number => {
    // Objetos: +30% a la reacción lunar correspondiente.
    const lunarItem = r === 'electrocharged' ? 'cumulonimbo' : r === 'bloom' ? 'erinias' : 'aguamarina';
    const base = lunarBase(attacker, partner) * (hasItem(attacker, lunarItem) ? 1.3 : 1);
    itemOnReaction(attacker, target, r, el, aura);
    const lname = r === 'electrocharged' ? 'Cargado-Lunar' : r === 'bloom' ? 'Florecimiento-Lunar' : 'Cristalización-Lunar';
    if (reactionCounts[r] <= 3 || reactionCounts[r] % 10 === 0) log(`${attacker.name}: ${tx(lname)}`);
    if (r === 'electrocharged') {
      const src = attacker.element === 'Electro' ? attacker : partner;
      emit({
        type: 'react',
        src: attacker.key,
        tgt: target.key,
        name: 'Cargado-Lunar',
        el: 'Electro',
      });
      emit({ type: 'status', tgt: target.key, status: 'cloud', dur: 8 });
      tickers.push({
        owner: src,
        interval: 2,
        timer: 1,
        until: t + 8,
        fn: () => lunarHit(src, target, base * 0.6 * (ineffaNightsoul() ? 1.15 : 1), 'Electro', 'Nube lunar'),
      });
    } else if (r === 'bloom') {
      const dendro = el === 'Dendro' ? attacker : partner;
      emit({
        type: 'react',
        src: attacker.key,
        tgt: target.key,
        name: 'Florecimiento-Lunar',
        el: 'Dendro',
      });
      lunarHit(dendro, target, base * 2 + emOf(dendro), 'Dendro', '');
    } else {
      const geo = el === 'Geo' ? attacker : partner;
      emit({
        type: 'react',
        src: attacker.key,
        tgt: target.key,
        name: 'Cristalización-Lunar',
        el: 'Geo',
      });
      attacker.shield = Math.max(attacker.shield, attacker.maxHp * 0.15);
      if (!lunarCores) {
        lunarCores = 3;
        ctx.token(geo, 'Núcleos lunares ×3', 999);
      }
      for (let i = 0; i < lunarCores; i++) lunarHit(geo, target, base * 0.5, 'Geo', i === 0 ? 'Núcleo lunar' : '');
    }
    void aura;
    return 1;
  };

  /**
   * Marca de Nahida: si un enemigo marcado sufre una reacción Dendro, los demás marcados
   * sufren la misma reacción.
   */
  let sharingDendro = false;
  const applyElement = (attacker: Ally, target: Enemy, el: Element): number => {
    const wasQuicken = t < target.quickenUntil && (el === 'Dendro' || el === 'Electro');
    const aura = t < target.auraUntil ? target.aura : null;
    const m = applyElementInner(attacker, target, el);
    if (sharingDendro || t >= (target.nahidaMarkUntil ?? 0)) return m;
    const r = aura && aura !== el ? reactionOf(el, aura) : null;
    const dendro = wasQuicken || (!!r && (el === 'Dendro' || aura === 'Dendro'));
    if (!dendro) return m;
    sharingDendro = true;
    for (const e of aliveEnemies()) {
      if (e === target || t >= (e.nahidaMarkUntil ?? 0)) continue;
      if (wasQuicken) e.quickenUntil = t + 1;
      else {
        e.aura = aura;
        e.auraUntil = t + 1;
        e.auraLockUntil = 0;
      }
      const m2 = applyElementInner(attacker, e, el);
      if (m2 > 1)
        applyRaw(attacker, e, baseAtk(attacker) * (m2 - 1), {
          el,
          kind: 'reaction',
        });
    }
    sharingDendro = false;
    return m;
  };

  /** Aplica un elemento y devuelve el multiplicador de daño de la reacción (1 si no hay). */
  const applyElementInner = (attacker: Ally, target: Enemy, el: Element): number => {
    // Aceleración activa: un golpe Dendro provoca Propagación y uno Electro, Intensificación.
    if (t < target.quickenUntil && (el === 'Dendro' || el === 'Electro')) {
      const name = el === 'Dendro' ? 'Propagación' : 'Intensificación';
      const rb =
        (el === 'Electro' && run.cortoCircuito ? 1.25 : 1) *
        (1 + (hasItem(attacker, 'presteza') ? 0.3 : 0) + (el === 'Dendro' && hasItem(attacker, 'suelo_mineral') ? 0.2 : 0));
      target.quickenUntil = 0;
      lastReact = { e: target, t };
      reactOnShield(target);
      emit({ type: 'react', src: attacker.key, tgt: target.key, name, el });
      emit({ type: 'statusEnd', tgt: target.key, status: 'quicken' });
      return 1.25 * rb * (1 + amplifyingBonus(emOf(attacker)));
    }
    if (t >= target.auraUntil) target.aura = null;
    const aura = target.aura;
    if (!aura) {
      if (el !== 'Anemo' && el !== 'Geo' && t >= target.auraLockUntil) {
        target.aura = el;
        target.auraBy = attacker;
        target.auraUntil = t + AURA_DURATION;
      }
      return 1;
    }
    if (aura === el) {
      target.auraBy = attacker;
      if (target.auraUntil !== Infinity) target.auraUntil = t + AURA_DURATION;
      return 1;
    }
    const r = reactionOf(el, aura);
    if (!r) return 1;
    lastReact = { e: target, t };
    reactOnShield(target);
    const partner = target.auraBy && target.auraBy !== attacker ? target.auraBy : attacker;
    reactionCounts[r] = (reactionCounts[r] ?? 0) + 1;
    for (const fn of team.reactionHooks) fn([el, aura]);
    // Reacciones lunares: con 2+ de Nod Krai, las reacciones con Hydro cambian.
    // Nefer en el equipo convierte por sí sola el Florecimiento en Florecimiento-Lunar.
    const hydro = el === 'Hydro' || aura === 'Hydro';
    if (hydro && ((mods.lunar && (r === 'electrocharged' || r === 'bloom' || r === 'crystallize')) || (neferLunar && r === 'bloom'))) {
      target.aura = null;
      target.auraLockUntil = t + 1;
      target.auraUntil = t + 3;
      return lunarReaction(r, attacker, partner, target, el, aura);
    }
    emit({
      type: 'react',
      src: attacker.key,
      tgt: target.key,
      name: REACTION_NAMES[r],
      el: r === 'swirl' || r === 'crystallize' ? aura : el,
    });
    if (reactionCounts[r] <= 3 || reactionCounts[r] % 10 === 0) log(`${attacker.name}: ${tx(REACTION_NAMES[r])}`);
    // La reacción consume el aura. Las auras propias de los enemigos vuelven a los 3 s.
    target.aura = null;
    target.auraLockUntil = t + 1;
    target.auraUntil = t + 3;
    // Corto Circuito / Llamas Ardientes: +25% a las reacciones con Electro / Pyro.
    const dendroReact = el === 'Dendro' || aura === 'Dendro';
    const rb =
      1 +
      (run.cortoCircuito && (el === 'Electro' || aura === 'Electro') ? 0.25 : 0) +
      (run.llamas && (el === 'Pyro' || aura === 'Pyro') ? 0.25 : 0) +
      (dendroReact && hasItem(attacker, 'suelo_mineral') ? 0.2 : 0);
    lastReaction = r;
    itemOnReaction(attacker, target, r, el, aura);
    const amp = (1 + amplifyingBonus(emOf(attacker))) * rb;
    switch (r) {
      case 'vaporize':
        return (el === 'Hydro' ? 2 : 1.5) * amp;
      case 'melt':
        return (el === 'Pyro' ? 2 : 1.5) * amp;
      case 'quicken':
        target.quickenUntil = t + 8;
        emit({ type: 'status', tgt: target.key, status: 'quicken', dur: 8 });
        return 1;
      case 'overload': {
        const bonus = 1 + mods.overloadDmg + (t < team.overloadBonusUntil ? 0.15 : 0);
        for (const e of aliveEnemies())
          applyRaw(attacker, e, transformative(attacker, 2) * bonus * rb, {
            el: 'Pyro',
            kind: 'reaction',
          });
        return 1;
      }
      case 'bloom':
        cores.push({ owner: attacker, at: t, spent: false });
        // Raíces de Erinias: 50% de crear otro núcleo.
        if (hasItem(attacker, 'erinias') && (attacker.element === 'Dendro' || attacker.element === 'Hydro') && rng.next() < 0.5)
          cores.push({ owner: attacker, at: t, spent: false });
        return 1;
      case 'superconduct':
        for (const e of aliveEnemies()) {
          applyRaw(attacker, e, transformative(attacker, 0.5) * rb, {
            el: 'Cryo',
            kind: 'reaction',
          });
          e.defDownUntil = t + 8;
        }
        return 1;
      case 'swirl':
        for (const e of aliveEnemies()) {
          applyRaw(attacker, e, transformative(attacker, 0.6) * (1 + mods.swirlDmg) * rb, { el: aura, kind: 'reaction' });
          if (e !== target && !e.aura) {
            e.aura = aura;
            e.auraUntil = t + AURA_DURATION;
          }
        }
        return 1;
      case 'crystallize':
        attacker.shield = Math.max(attacker.shield, attacker.maxHp * 0.15);
        team.crystals = Math.min(6, team.crystals + 1);
        return 1;
      case 'freeze':
        if (target.noFreeze) return 1;
        target.frozenUntil = t + (target.elite ? 1 : 2);
        target.frozenSince = t;
        emit({
          type: 'status',
          tgt: target.key,
          status: 'freeze',
          dur: target.elite ? 1 : 2,
        });
        return 1;
      case 'electrocharged':
        dots.push({
          owner: attacker,
          target,
          perSecond: transformative(attacker, 0.4) * rb * (ineffaNightsoul() ? 1.15 : 1),
          until: t + 4,
          timer: 1,
          burning: false,
        });
        return 1;
      case 'burning': {
        const perSecond = transformative(attacker, 0.25) * rb * (emilieInTeam ? 1.5 : 1);
        const burnTargets = [target];
        // Estudios Forenses: 50% de que la Quemadura se extienda a los demás enemigos.
        if (emilieInTeam && rng.next() < 0.5) burnTargets.push(...aliveEnemies().filter((e) => e !== target));
        const burnDur = hasItem(attacker, 'llamas_irminsul') ? 9 : 6;
        for (const bt of burnTargets) {
          emit({ type: 'status', tgt: bt.key, status: 'burn', dur: burnDur });
          dots.push({
            owner: attacker,
            target: bt,
            perSecond,
            until: t + burnDur,
            timer: 1,
            burning: true,
          });
        }
        return 1;
      }
    }
    return 1;
  };

  const markLyney = (target: Enemy) => {
    if (team.lyneyMark && team.lyneyMark.target === target && target.alive) team.lyneyMark.stacks = Math.min(4, team.lyneyMark.stacks + 1);
    else team.lyneyMark = { target, stacks: 1 };
  };

  const hit: CombatCtx['hit'] = (a, target, mult, el, opts) => {
    if (!target || !target.alive) return;
    let bonus = 0;
    if (t < Number(a.flags.allBonusUntil ?? -1)) bonus += Number(a.flags.allBonus ?? 0);
    if (opts.kind === 'normal') {
      bonus += a.normalDmg;
      if (t < Number(a.flags.normalBonusUntil ?? -1)) bonus += Number(a.flags.normalBonus ?? 0);
      if (a.charId === 'hutao' && t < Number(a.flags.paramitaUntil ?? -1)) {
        const missing = 1 - a.hp / a.maxHp;
        bonus += 1 + 0.2 * Math.floor(missing / 0.3);
      }
    }
    if (opts.kind === 'skill') bonus += a.skillDmg;
    if (el === 'Cryo' && a.zone === 'on' && t < team.cryoOnFieldBonusUntil) bonus += 0.15;
    if (a.charId === 'lyney' && el === 'Pyro' && team.lyneyMark?.target.alive) bonus += 0.35 * team.lyneyMark.stacks;
    if ((el === 'Hydro' || el === 'Cryo') && t < target.resShredUntil) bonus += target.resShred;
    if (el === 'Cryo' && shenheInTeam) bonus += 0.25;
    // Objetos que suben el daño del golpe.
    if (hasItem(a, 'llamas_irminsul') && target.aura === 'Pyro' && t < target.auraUntil) bonus += 0.2;
    if (hasItem(a, 'shivada') && (a.element === 'Cryo' || a.element === 'Hydro') && t < target.frozenUntil) bonus += 0.2;
    // Modo Nightsoul y lazo Natlan.
    let atkMult = 1;
    let critRate = a.critRate;
    let critDmg = a.critDmg;
    if (t < Number(a.flags.granizoUntil ?? -1)) atkMult *= 1.2;
    if (hasItem(a, 'aire_caliente')) atkMult *= 1 + 0.03 * Math.floor(t / 10);
    if (kresnikita) atkMult *= 1.15;
    if (hasItem(a, 'tsarina')) {
      const steps = Math.floor((1 - a.hp / a.maxHp) / 0.2 + 1e-9);
      critRate += 0.05 * steps;
      critDmg += 0.05 * steps;
    }
    if (nightsoul(a)) {
      if (a.charId === 'bennett') atkMult = 1.2;
      if (a.charId === 'kachina') el = 'Geo';
      if (a.charId === 'mavuika' || a.charId === 'mavuika5') {
        const scale = 1 + 0.25 * (natlanCount - 1);
        critRate += 0.25 * scale;
        critDmg += 0.5 * scale;
      }
    }
    if (mods.natlan >= 0 && a.charDef.bonds.includes('natlan')) bonus += BOND_VALUES.natlan.dmg[mods.natlan];
    bonus += Number(a.flags.dmgBonus ?? 0) + team.fanfare;
    if (el && xilonenEls.has(el) && xilonenAlly && nightsoul(xilonenAlly)) bonus += 0.3;
    // Hexerei de Nicole: con su escudo, ataque extra igual al 150% del de Nicole.
    const nicoleAtk = a.shield > 0 ? Number(a.flags.nicoleAtk ?? 0) : 0;
    let dmg = (baseAtk(a) * atkMult + nicoleAtk) * mult * (1 + bonus) * charDmgMult(a);
    if (opts.quarterVsElite && target.elite) dmg *= PERCENT_HP_VS_ELITE;
    const crit = rng.next() < critRate;
    if (crit) {
      dmg *= 1 + critDmg;
      if (run.ruptura && rng.next() < 0.2) target.ruptureUntil = t + 6;
      // Tormenta de Hielo: ralentiza al enemigo. Granizo Eléctrico: +20% de ataque.
      if (hasItem(a, 'tormenta_hielo')) (target.st ??= {}).slowUntil = t + 3;
      if (hasItem(a, 'granizo')) a.flags.granizoUntil = t + 5;
    }
    // Fragmentación: un golpe Geo rompe a un enemigo congelado.
    if (el === 'Geo' && t < target.frozenUntil) {
      target.frozenUntil = t;
      emit({
        type: 'react',
        src: a.key,
        tgt: target.key,
        name: REACTION_NAMES.shatter,
        el: 'Cryo',
      });
      emit({ type: 'statusEnd', tgt: target.key, status: 'freeze' });
      applyRaw(a, target, transformative(a, 1.5), {
        el: null,
        kind: 'reaction',
      });
    }
    // Núcleos Dendro: Electro provoca Hiperflorecimiento y Pyro, Florecimiento ardiente.
    if ((el === 'Electro' || el === 'Pyro') && opts.apply !== false) {
      const core = cores.find((c) => !c.spent);
      if (core) {
        core.spent = true;
        if (el === 'Electro') {
          emit({
            type: 'react',
            src: a.key,
            tgt: target.key,
            name: REACTION_NAMES.hyperbloom,
            el: 'Electro',
          });
          applyRaw(a, target, transformative(a, 3) * (run.cortoCircuito ? 1.25 : 1), { el: 'Dendro', kind: 'reaction' });
        } else {
          emit({
            type: 'react',
            src: a.key,
            tgt: target.key,
            name: REACTION_NAMES.burgeon,
            el: 'Pyro',
          });
          for (const e of aliveEnemies())
            applyRaw(a, e, transformative(a, 3) * (run.llamas ? 1.25 : 1), {
              el: 'Dendro',
              kind: 'reaction',
            });
        }
      }
    }
    lastReaction = null;
    const preReact = dmg;
    const reactMult = el && opts.apply !== false ? applyElement(a, target, el) : 1;
    dmg *= reactMult;
    applyRaw(a, target, dmg, { el, crit, kind: opts.kind });
    // Botella Termal: el daño extra de Vaporizar se extiende como daño Hydro.
    if (lastReaction === 'vaporize' && reactMult > 1 && hasItem(a, 'botella_termal'))
      for (const e of aliveEnemies()) if (e !== target) applyRaw(a, e, preReact * (reactMult - 1), { el: 'Hydro', kind: 'reaction' });
    if (a.charId === 'lyney' && (opts.kind === 'charged' || opts.kind === 'skill')) markLyney(target);
    // Lohen (Errante): ejecuta a enemigos normales con poca vida.
    if (mods.execute && target.alive && !target.elite && target.hp < target.maxHp * mods.execute) executeEnemy(a, target, 'Lohen: ejecución');
  };

  const executeEnemy = (a: Ally, target: Enemy, text: string) => {
    if (!target.alive) return;
    log(tx('{0} sobre {1}', text, target.name));
    applyRaw(a, target, target.hp + 1, {
      el: null,
      kind: 'passive',
      trueDmg: true,
    });
  };

  // ---------- Habilidades de los objetos ----------
  const emBuff = (a: Ally, amount: number, secs: number) => {
    a.flags.emBonus = Math.max(t < Number(a.flags.emBonusUntil ?? -1) ? Number(a.flags.emBonus ?? 0) : 0, amount);
    a.flags.emBonusUntil = t + secs;
  };
  const itemOnReaction = (a: Ally, target: Enemy, r: string, el: Element, aura: Element) => {
    if (!a.items.length) return;
    if (r === 'swirl' && hasItem(a, 'remolino') && t >= Number(a.flags.remolinoNext ?? 0)) {
      a.flags.remolinoNext = t + 1;
      for (const x of allies) heal(x, x.maxHp * 0.05);
    }
    if (r === 'crystallize' && hasItem(a, 'aguamarina') && !a.flags.aguamarinaUsed) {
      a.flags.aguamarinaUsed = true;
      for (const x of allies) {
        const extra = Math.round(x.maxHp * 0.15);
        x.maxHp += extra;
        x.hp += extra;
      }
    }
    if (r === 'electrocharged' && hasItem(a, 'cumulonimbo') && rng.next() < 0.1) stun(target, target.elite ? 1 : 2);
    if (r === 'overload' && hasItem(a, 'bombas_klee') && (a.element === 'Electro' || a.element === 'Pyro'))
      for (const e of aliveEnemies()) e.defDownUntil = Math.max(e.defDownUntil, t + 5);
    if ((el === 'Dendro' || aura === 'Dendro') && hasItem(a, 'akasha')) emBuff(a, 200, 5);
    if (r === 'melt' && hasItem(a, 'kresnikita') && !kresnikita) {
      kresnikita = true;
      log(tx('Kresnikita: el ataque del equipo sube 15%'));
    }
  };
  const itemOnDamaged = (target: Ally, attacker: Enemy, dmg: number) => {
    if (!target.items.length) return;
    // Aura Rocosa: devuelve el 3% del daño recibido.
    if (hasItem(target, 'aura_rocosa') && dmg > 0) applyRaw(target, attacker, dmg * 0.03, { el: null, kind: 'passive', trueDmg: true });
    // Pararrayos: +1% de defensa por golpe (máx. 20%).
    if (hasItem(target, 'pararrayos')) target.flags.pararrayosDef = Math.min(0.2, Number(target.flags.pararrayosDef ?? 0) + 0.01);
    // Mandrágoras de Embla: 3 cargas; devuelven 200% de su Maestría Elemental (enfriamiento: 5 s).
    if (hasItem(target, 'mandragoras') && Number(target.flags.mandragoras ?? 3) > 0 && t >= Number(target.flags.mandragorasNext ?? 0)) {
      target.flags.mandragoras = Number(target.flags.mandragoras ?? 3) - 1;
      target.flags.mandragorasNext = t + 5;
      applyRaw(target, attacker, emOf(target) * 2, { el: 'Dendro', kind: 'passive' });
    }
    // Prisma: al bajar al 50% de vida, escudo del 30% de su vida máxima (una vez).
    if (hasItem(target, 'prisma') && !target.flags.prismaUsed && target.hp > 0 && target.hp < target.maxHp / 2) {
      target.flags.prismaUsed = true;
      target.shield = Math.max(target.shield, target.maxHp * 0.3);
    }
  };
  const itemOnSkill = (a: Ally) => {
    if (!a.items.length) return;
    if (hasItem(a, 'cultivo') && (a.element === 'Anemo' || a.element === 'Dendro')) emBuff(a, 100, 5);
    // Conductor de Cerezo: cada 3 habilidades, la definitiva sin esperar su enfriamiento.
    if (hasItem(a, 'conductor') && a.kit.burst) {
      a.flags.conductor = Number(a.flags.conductor ?? 0) + 1;
      if (Number(a.flags.conductor) % 3 === 0 && a.burstTimer !== Infinity) a.burstTimer = 0;
    }
  };

  const heal = (target: Ally, amount: number) => {
    // Cualquier curación quita la marca de los Acechadores.
    if (Number(target.flags.markUntil ?? 0) > t) target.flags.markUntil = 0;
    amount *= 1 + target.healBonus;
    const real = Math.min(amount, target.maxHp - target.hp);
    if (real >= 1) emit({ type: 'heal', tgt: target.key, amount: Math.round(real) });
    target.hp = Math.min(target.maxHp, target.hp + amount);
  };

  let freeRevive = !!run.estatua;
  const revive = (a: Ally) => {
    a.hp = a.maxHp * REVIVE_HP;
    // Estatua de los Siete: la primera revivida del combate no resta tiempo.
    if (freeRevive) {
      freeRevive = false;
      emit({ type: 'revive', tgt: a.key, free: true });
      log(tx('{0} cae y la Estatua de los Siete lo revive con 70% de vida, sin perder tiempo', a.name));
      return;
    }
    timeLimit -= REVIVE_TIME_PENALTY;
    revives++;
    emit({ type: 'revive', tgt: a.key });
    log(tx('{0} cae y revive con 70% de vida (−{1} s de combate)', a.name, REVIVE_TIME_PENALTY));
  };

  const ctx: CombatCtx = {
    get t() {
      return t;
    },
    rng,
    allies,
    enemies,
    front: () => enemies.find((e) => e.alive && !e.st?.immune) ?? enemies.find((e) => e.alive),
    random: () => {
      const all = aliveEnemies();
      const alive = all.some((e) => !e.st?.immune) ? all.filter((e) => !e.st?.immune) : all;
      return alive.length ? alive[rng.int(alive.length)] : undefined;
    },
    hit,
    aoe: (a, mult, el, opts) => {
      for (const e of aliveEnemies()) hit(a, e, mult, el, opts);
    },
    aura: (a, target, el) => {
      if (target.alive) applyElement(a, target, el);
    },
    every: (owner, interval, duration, fn, firstDelay) => {
      const tk = {
        owner,
        interval,
        timer: firstDelay ?? interval,
        until: t + duration,
        fn,
      };
      tickers.push(tk);
      return tk;
    },
    heal,
    selfDamage: (a, amount) => {
      a.hp -= amount;
      if (a.hp <= 0) revive(a);
    },
    taunt: (name, hp, duration, onEnd, ownerAlly) => {
      const tn: Taunt = { name, hp, until: t + duration, onEnd, ended: false };
      taunts.push(tn);
      const owner = ownerAlly ?? allies.find((x) => x.kit.skill && (name === 'Baron Bunny' ? x.charId === 'amber' : x.charId === 'lynette'));
      emit({
        type: 'token',
        id: `tn${taunts.length}`,
        owner: owner?.key ?? 'a0',
        label: `${name} (señuelo)`,
        el: owner?.element ?? 'Anemo',
        until: t + duration,
        taunt: true,
      });
      (tn as Taunt & { fxId?: string }).fxId = `tn${taunts.length}`;
    },
    token: (owner, label, duration) => {
      const id = `tk${fx.length}`;
      emit({
        type: 'token',
        id,
        owner: owner.key,
        label,
        el: owner.element,
        until: t + duration,
        taunt: false,
      });
    },
    log,
    team,
    rewards,
    rawHit: (a, target, amount, el, trueDmg) => {
      if (target) applyRaw(a, target, amount, { el, kind: 'passive', trueDmg });
    },
    em: (a) => emOf(a),
    execute: (a, target) => executeEnemy(a, target, `${a.name}: ejecución`),
  };

  const endTaunt = (tn: Taunt) => {
    if (tn.ended) return;
    tn.ended = true;
    const id = (tn as Taunt & { fxId?: string }).fxId;
    if (id) emit({ type: 'tokenEnd', id });
    tn.onEnd?.();
  };

  const damageAlly = (target: Ally, raw: number, attacker: Enemy) => {
    // Hexerei de Mona: 30% de evadir y aplicar Hydro al atacante.
    if (target.charId === 'mona' && target.flags.hexerei && rng.next() < 0.3) {
      emit({
        type: 'react',
        src: target.key,
        tgt: attacker.key,
        name: 'Evasión',
        el: 'Hydro',
      });
      applyElement(target, attacker, 'Hydro');
      return;
    }
    // Adeptus de Xiao: probabilidad de evadir el golpe.
    if (target.evade > 0 && rng.next() < target.evade) {
      emit({ type: 'react', src: target.key, tgt: attacker.key, name: 'Evasión', el: 'Anemo' });
      return;
    }
    const def = target.def * (target.charId === 'kachina' && nightsoul(target) ? 1.1 : 1) * (1 + Number(target.flags.pararrayosDef ?? 0));
    // Cría de Geovishap: muy débil contra escudos.
    if (attacker.def.ability === 'cria' && target.shield > 0) raw *= 0.5;
    // Promesa de la Tsarina: recibe 15% menos daño.
    if (hasItem(target, 'tsarina')) raw *= 0.85;
    let dmg = raw * (100 / (100 + def));
    target.lastAttacker = attacker;
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }
    target.hp -= dmg;
    emit({
      type: 'hurt',
      src: attacker.key,
      tgt: target.key,
      amount: Math.round(dmg),
    });
    target.kit.onDamaged?.(ctx, target);
    itemOnDamaged(target, attacker, dmg);
    if (mods.boreas && !boreasUsed && target.charId === 'varka' && target.hp > 0 && target.hp < target.maxHp / 2) {
      // Andrius se queda hasta el final del combate: ralentiza y ataca cada 3 s.
      boreasUsed = true;
      slowUntil = Infinity;
      log(tx('Varka invoca a Andrius hasta el final del combate'));
      ctx.token(target, 'Andrius', 999);
      const varka = target;
      tickers.push({
        owner: varka,
        interval: 3,
        timer: 3,
        until: Infinity,
        fn: () => {
          const e = ctx.front();
          if (e) hit(varka, e, 1.1, 'Cryo', { kind: 'passive' });
        },
      });
    }
    // Comunicación Animal: el primer aliado que baja al 20% vuelve al 100% (una vez).
    if (run.animal && !animalUsed && target.hp > 0 && target.hp <= target.maxHp * 0.2) {
      animalUsed = true;
      target.hp = target.maxHp;
      log(tx('Comunicación Animal: {0} recupera toda su vida', target.name));
      emit({
        type: 'heal',
        tgt: target.key,
        amount: Math.round(target.maxHp * 0.8),
      });
    }
    // Poción de Vida: al bajar al 50%, recupera 30% (una vez).
    if (target.flags.lifePotion && target.hp > 0 && target.hp < target.maxHp * 0.5) {
      target.flags.lifePotion = false;
      heal(target, target.maxHp * 0.3 * Number(target.flags.potionMult ?? 1));
      log(tx('{0} bebe la poción de Vida', target.name));
    }
    if (target.hp <= 0) revive(target);
  };

  const snapshot = () => {
    frames.push({
      t: Math.round(t * 10) / 10,
      timeLimit,
      allies: allies.map((a) => ({
        key: a.key,
        hp: Math.round(a.hp),
        maxHp: a.maxHp,
        shield: Math.round(a.shield),
        skill: a.active && a.kit.skillCd ? (a.skillCharges > 0 ? 1 : Math.max(0, Math.min(1, 1 - a.skillTimer / (a.kit.skillCd * a.skillCdMult)))) : 0,
        burst: a.active && a.kit.burstCd ? Math.max(0, Math.min(1, 1 - a.burstTimer / (a.kit.burstCd * a.burstCdMult))) : 0,
      })),
      enemies: enemies.map((e) => ({
        key: e.key,
        hp: Math.round(e.hp),
        maxHp: e.maxHp,
        aura: e.aura,
        ...(e.eshield
          ? { shield: e.eshield.charges !== undefined ? e.eshield.charges / (e.eshield.maxCharges ?? 3) : e.eshield.hp / e.eshield.max, shieldEl: e.eshield.el }
          : {}),
        ...(t < (e.stunUntil ?? 0) ? { stunned: true } : {}),
        ...(e.st?.immune ? { immune: true } : {}),
      })),
    });
  };

  // Arconte: los enemigos empiezan con menos vida (la mitad contra jefes).
  if (mods.arconte >= 0) {
    const pct = BOND_VALUES.arconte.enemyHp[mods.arconte];
    for (const e of enemies) e.hp = Math.round(e.maxHp * (1 - (e.def.boss ? pct / 2 : pct)));
  }
  // Inazuma: un rayo quita un % de la vida máxima de un enemigo al azar.
  const inazumaAlly = allies.find((x) => x.charDef.bonds.includes('inazuma'));
  if (mods.inazuma >= 0 && inazumaAlly) {
    const lv = mods.inazuma;
    tickers.push({
      owner: inazumaAlly,
      interval: BOND_VALUES.inazuma.interval[lv] - (run.seirai ? 1 : 0),
      timer: BOND_VALUES.inazuma.interval[lv] - (run.seirai ? 1 : 0),
      until: Infinity,
      fn: () => {
        const alive = aliveEnemies();
        if (!alive.length) return;
        const e = alive[rng.int(alive.length)];
        const pct = BOND_VALUES.inazuma.hpPct[lv] * (e.elite ? PERCENT_HP_VS_ELITE : 1);
        emit({
          type: 'react',
          src: inazumaAlly.key,
          tgt: e.key,
          name: 'Rayo de Inazuma',
          el: 'Electro',
        });
        applyRaw(inazumaAlly, e, e.maxHp * pct, {
          el: 'Electro',
          kind: 'passive',
          trueDmg: true,
        });
      },
    });
  }
  // Arataki Gang: Kuki Shinobu cura a Itto y hace daño durante 10 s.
  const itto = allies.find((x) => x.charId === 'itto');
  if (mods.gang && itto) {
    heal(itto, itto.maxHp * BOND_VALUES.gang.heal);
    ctx.token(itto, 'Kuki Shinobu', BOND_VALUES.gang.duration);
    tickers.push({
      owner: itto,
      interval: 1,
      timer: 1,
      until: BOND_VALUES.gang.duration,
      fn: () => {
        const e = ctx.front();
        if (e)
          applyRaw(itto, e, itto.maxHp * BOND_VALUES.gang.dmgPct, {
            el: 'Electro',
            kind: 'passive',
          });
      },
    });
  }
  // Modo Nightsoul: barra de Phlogiston de 25 s.
  for (const a of allies) if (Number(a.flags.nightsoulUntil) > 0) ctx.token(a, 'Nightsoul', nightsoulDur);
  const citlali = allies.find((x) => x.charId === 'citlali' && Number(x.flags.nightsoulUntil) > 0);
  if (citlali) for (const a of onField()) a.shield = Math.max(a.shield, emOf(citlali) * 1.5);
  // Poción Prohibida: un Gran Espíritu del Viento atrae a los enemigos y absorbe elementos.
  for (const a of allies) {
    if (!a.flags.prohibida) continue;
    ctx.taunt('Gran Espíritu del Viento', a.maxHp * 0.5, 10, undefined, a);
    tickers.push({
      owner: a,
      interval: 1.5,
      timer: 0.5,
      until: 10,
      fn: () => ctx.aoe(a, 0.4, 'Anemo', { kind: 'passive' }),
    });
  }
  // Bendición de Morax: escudo Geo del 10% de la vida máxima a los On-Field.
  if (run.morax) for (const a of onField()) a.shield = Math.max(a.shield, a.maxHp * 0.1);
  // Efectos al iniciar el combate (solo si el personaje está en su zona).
  // ---------- Habilidades de los enemigos ----------
  let lastReact: { e: Enemy; t: number } | null = null;
  const ELS4: Element[] = ['Pyro', 'Cryo', 'Electro', 'Hydro'];
  const pickEl = (els: Element[]) => els[Math.floor(rng.next() * els.length)];
  const say = (e: Enemy, name: string, el?: Element | null) => emit({ type: 'react', src: e.key, tgt: e.key, name, el: el ?? e.atkEl ?? 'Geo' });
  const setElement = (e: Enemy, el: Element | null) => {
    e.element = el ?? undefined;
    e.atkEl = el;
    if (el && el !== 'Anemo' && el !== 'Geo') {
      e.aura = el;
      e.auraUntil = Infinity;
    }
  };
  const giveShield = (e: Enemy, sh: Omit<EnemyShield, 'max'>) => {
    e.eshield = { ...sh, max: sh.hp };
    setElement(e, sh.el);
    say(e, `Escudo ${sh.el}`, sh.el);
  };
  const stun = (e: Enemy, secs: number, bonus = 0, bonusSecs = secs) => {
    e.stunUntil = Math.max(e.stunUntil ?? 0, t + secs);
    if (bonus) {
      e.takenBonus = bonus;
      e.takenUntil = t + bonusSecs;
    }
    say(e, '¡Aturdido!');
    emit({ type: 'status', tgt: e.key, status: 'freeze', dur: secs });
  };
  const breakShield = (e: Enemy) => {
    const sh = e.eshield!;
    e.eshield = null;
    say(e, '¡Escudo roto!', sh.el);
    log(tx('{0}: escudo {1} roto', e.name, sh.el));
    if (sh.stun || sh.bonus) stun(e, sh.stun, sh.bonus);
    onShieldBroken(e);
  };
  /** Una reacción contra un escudo de cargas le quita una (máximo una por segundo). */
  const reactOnShield = (e: Enemy) => {
    const sh = e.eshield;
    if (!sh || sh.charges === undefined || (sh.chargeOn ?? 'reaction') !== 'reaction') return;
    if (t < Number(e.st?.chargeCd ?? 0)) return;
    e.st = { ...e.st, chargeCd: t + 1 };
    sh.charges--;
    if (sh.charges <= 0) breakShield(e);
  };
  const enemyIncoming = (
    attacker: Ally,
    e: Enemy,
    amount: number,
    meta: { el: Element | null; kind: string; trueDmg?: boolean; lunar?: boolean },
  ): number | null => {
    const direct = meta.kind === 'normal' || meta.kind === 'charged' || meta.kind === 'skill' || meta.kind === 'burst';
    // Maquinaria Eterna en fase 2: no recibe daño mientras queden sus invocaciones.
    if (e.st?.immune) {
      if (t >= Number(e.st.immuneSay ?? 0)) {
        e.st.immuneSay = t + 2;
        say(e, 'Inmune', null);
      }
      return null;
    }
    if (direct && e.evade && rng.next() < e.evade) {
      say(e, 'Evade', e.atkEl);
      return null;
    }
    // Sucesor Nocheescarcha: las reacciones lunares ignoran su inmunidad y su reducción.
    const lunarPierce = e.def.ability === 'sucesor' && !!meta.lunar;
    if (e.immuneEl && meta.el === e.immuneEl && !lunarPierce) {
      say(e, 'Inmune', meta.el);
      return null;
    }
    let mult = 1;
    if (e.def.ability === 'sucesor') mult *= lunarPierce ? 1.2 : 0.8;
    // Maquinarias de las Ruinas: 5% de quedar aturdidas con cada golpe.
    if (e.def.ability === 'ruina' && direct && t >= (e.stunUntil ?? 0) && rng.next() < 0.05) stun(e, 5, 0.2);
    if (t < (e.takenUntil ?? 0)) mult *= 1 + (e.takenBonus ?? 0);
    // Mitachurl: −20% de daño hasta recibir su cuota.
    const pool = Number(e.st?.pool ?? 0);
    if (pool > 0) {
      mult *= 0.8;
      e.st!.pool = pool - amount;
      if (Number(e.st!.pool) <= 0) say(e, '¡Escudo roto!', null);
    }
    const sh = e.eshield;
    if (sh && !meta.trueDmg) {
      // Bautista: cada golpe quita una carga y el escudo absorbe todo el daño.
      if (sh.chargeOn === 'hit') {
        sh.charges = (sh.charges ?? 1) - 1;
        emit({ type: 'dmg', src: attacker.key, tgt: e.key, amount: 0, el: meta.el, crit: false, kind: meta.kind as HitKind });
        if (sh.charges <= 0) breakShield(e);
        return null;
      }
      // Señor Nocheescarcha: solo las reacciones lunares quitan cargas.
      if (sh.chargeOn === 'lunar') {
        if (meta.lunar) {
          sh.charges = (sh.charges ?? 1) - 1;
          if (sh.charges <= 0) breakShield(e);
        }
        return amount * mult * (1 - sh.dr);
      }
      if (sh.charges !== undefined) return amount * mult * (1 - sh.dr);
      const reacted = (lastReact?.e === e && lastReact.t === t) || ((sh.el === 'Anemo' || sh.el === 'Geo') && !!meta.el && meta.el !== sh.el);
      const toShield = amount * (reacted ? 1 : 0.1) * (100 / (100 + e.def.def));
      sh.hp -= toShield;
      if (sh.hp <= 0) breakShield(e);
      if (sh.absorb) {
        emit({ type: 'dmg', src: attacker.key, tgt: e.key, amount: Math.round(toShield), el: meta.el, crit: false, kind: meta.kind as HitKind });
        return null;
      }
      mult *= 1 - sh.dr;
    }
    return amount * mult;
  };
  const enemyAfterDamage = (e: Enemy) => {
    const frac = e.hp / e.maxHp;
    const st = (e.st ??= {});
    switch (e.def.ability) {
      case 'lector':
        if (!st.shielded && frac <= 0.2) {
          st.shielded = true;
          giveShield(e, { el: e.atkEl ?? 'Hydro', hp: e.maxHp * 0.8, absorb: true, dr: 0, stun: 8, bonus: 0.2 });
        }
        break;
      case 'geovishap':
        if (!st.absorbed && frac <= 0.7) {
          st.absorbed = true;
          setElement(e, pickEl(ELS4));
          say(e, `Absorbe ${e.atkEl}`);
        }
        break;
      case 'oceanida': {
        const lost = Math.floor((1 - frac) / 0.2);
        while (Number(st.summons ?? 0) < Math.min(4, lost)) {
          st.summons = Number(st.summons ?? 0) + 1;
          say(e, 'Invocación de agua', 'Hydro');
          const oce = e;
          const dummy = allies[0];
          tickers.push({
            owner: dummy,
            interval: 2,
            timer: 1,
            until: Infinity,
            fn: () => {
              if (!oce.alive) return;
              const front = onField();
              if (front.length) damageAlly(front[Math.floor(rng.next() * front.length)], oce.def.atk * 0.5, oce);
            },
          });
        }
        break;
      }
      case 'rey':
        if (!st.half && frac <= 0.5) {
          st.half = true;
          e.evade = 1;
          st.evadeEnd = t + 10;
          say(e, 'Evasión total', 'Geo');
        }
        break;
    }
  };
  const onShieldBroken = (e: Enemy) => {
    const st = (e.st ??= {});
    if (e.def.ability === 'bautista') {
      st.broken = Number(st.broken ?? 0) + 1;
      if (Number(st.broken) >= 3) {
        st.broken = 0;
        stun(e, 10, 0.3);
        st.idx = 0;
        st.next = t + 10;
      } else {
        st.idx = (Number(st.idx) + 1) % 3;
        st.next = t + 5;
      }
      st.active = false;
    }
    if (e.def.ability === 'raskolnikov') {
      st.channel = false;
      st.channelAt = t + 25;
      setElement(e, 'Pyro');
    }
  };
  const initEnemy = (e: Enemy) => {
    const st: Record<string, number | string | string[] | boolean> = {};
    e.st = st;
    e.atkEl = e.def.element ?? null;
    switch (e.def.ability) {
      case 'mago': {
        const el = pickEl(ELS4);
        giveShield(e, { el, hp: e.maxHp * 0.6, absorb: true, dr: 0, stun: 0, bonus: 0 });
        break;
      }
      case 'lector':
        setElement(e, pickEl(['Hydro', 'Electro', 'Pyro']));
        break;
      case 'mitachurl':
        st.pool = e.maxHp;
        break;
      case 'bautista': {
        const els = [...ELS4];
        st.els = [0, 1, 2].map(() => els.splice(Math.floor(rng.next() * els.length), 1)[0]);
        st.idx = 0;
        st.next = 3;
        st.active = false;
        break;
      }
      case 'primigenio':
        setElement(e, pickEl(ELS4));
        st.slam = 15;
        break;
      case 'azdaha':
        e.def = { ...e.def, phaseElement: pickEl(ELS4) };
        break;
      case 'slime':
        setElement(e, pickEl(['Anemo', 'Geo', 'Pyro', 'Hydro', 'Electro', 'Cryo', 'Dendro']));
        e.name = L(`Slime ${e.atkEl}`, `${e.atkEl} Slime`);
        break;
      case 'fantasmal':
        e.noFreeze = true;
        st.boostAt = 10;
        break;
      case 'oceanida':
        e.noFreeze = true;
        break;
      case 'iridiscente':
        st.rotate = 0;
        break;
      case 'criaAcechador':
      case 'acechador':
        setElement(e, pickEl(['Electro', 'Geo']));
        if (e.def.ability === 'acechador') e.evade = 0.2;
        break;
      case 'rey':
        e.evade = 0.2;
        break;
      case 'fatuiElite':
        st.shieldAt = 10;
        break;
      case 'raskolnikov':
        st.channelAt = 15;
        break;
      case 'espectro':
      case 'sucesor': {
        const el = pickEl(['Electro', 'Hydro', 'Dendro', 'Cryo', 'Pyro', 'Geo', 'Anemo']);
        setElement(e, el);
        if (e.def.ability === 'sucesor') e.immuneEl = el;
        e.name = `${e.def.name} (${el})`;
        break;
      }
      case 'senor':
        st.cycle = 20;
        break;
    }
  };
  /** Maquinaria Eterna: al vaciar la fase 1 se vuelve inmune e invoca a sus tres máquinas. */
  const enterMachinePhase2 = (e: Enemy) => {
    const st = (e.st ??= {});
    st.phase2 = true;
    st.immune = true;
    const hpScale = e.maxHp / e.def.hp;
    const atkScale = e.def.atk / 25;
    e.maxHp = Math.round(e.maxHp * (8000 / 6000));
    e.hp = e.maxHp;
    say(e, 'Fase 2: inmune', null);
    log(tx('{0} entra en la fase 2 e invoca a sus máquinas', e.name));
    for (const id of ['t_destructor', 't_defensor', 't_explorador']) {
      const base = TRIBE_ENEMIES[id];
      const d: EnemyDef = { ...base, hp: Math.round(base.hp * hpScale * 1.5), atk: Math.round(base.atk * atkScale * 1.5 * 10) / 10, def: base.def * 1.5 };
      const m: Enemy = {
        ...enemies[0],
        key: `e${enemies.length}`,
        def: d,
        name: d.name,
        hp: d.hp,
        maxHp: d.hp,
        attackTimer: 1 + rng.next(),
        aura: null,
        auraBy: null,
        auraUntil: Infinity,
        auraLockUntil: 0,
        frozenUntil: 0,
        frozenSince: 0,
        defDownUntil: 0,
        ruptureUntil: 0,
        petrifiedUntil: 0,
        resShred: 0,
        resShredUntil: 0,
        quickenUntil: 0,
        element: undefined,
        phased: false,
        alive: true,
        elite: false,
        eshield: null,
        stunUntil: 0,
        takenBonus: 0,
        takenUntil: 0,
        evade: 0,
        immuneEl: null,
        atkEl: null,
        st: { summonOf: e.key },
      };
      enemies.push(m);
    }
  };
  const onEnemyDeath = (e: Enemy) => {
    // Espectro Elemental: explota al morir.
    if (e.def.ability === 'espectro') {
      say(e, 'Explosión', e.atkEl);
      for (const a of onField()) if (a.hp > 0) damageAlly(a, e.def.atk * 1.2, e);
    }
    // Invocaciones de la Maquinaria Eterna: con las tres derrotadas, el jefe pierde la inmunidad.
    const boss = e.st?.summonOf ? enemies.find((x) => x.key === e.st!.summonOf) : undefined;
    if (boss && boss.alive && !enemies.some((x) => x.alive && x.st?.summonOf === boss.key)) {
      boss.st!.immune = false;
      stun(boss, 10, 0.2);
      log(tx('{0} pierde la inmunidad', boss.name));
    }
  };
  const enemyTick = (e: Enemy) => {
    const st = (e.st ??= {});
    switch (e.def.ability) {
      case 'bautista':
        if (!st.active && t >= Number(st.next) && t >= (e.stunUntil ?? 0)) {
          const el = (st.els as Element[])[Number(st.idx)];
          st.active = true;
          st.deadline = t + 15;
          giveShield(e, { el, hp: 15, absorb: true, dr: 0, charges: 15, maxCharges: 15, chargeOn: 'hit', stun: 5, bonus: 0 });
        } else if (st.active && t >= Number(st.deadline)) {
          // No rompieron el escudo a tiempo: golpe en área y reinicia el ciclo.
          const el = e.eshield?.el ?? e.atkEl;
          say(e, 'Golpe elemental', el);
          for (const a of onField()) damageAlly(a, e.def.atk * 2.5, e);
          e.eshield = null;
          st.active = false;
          st.idx = 0;
          st.broken = 0;
          st.next = t + 3;
        }
        break;
      case 'primigenio':
        if (t >= Number(st.slam) && t >= (e.stunUntil ?? 0)) {
          st.slam = t + 15;
          const front = onField();
          if (front.some((a) => a.shield > 0)) {
            say(e, 'Golpe interrumpido', 'Geo');
            const hurt = Math.min(e.hp - 1, e.maxHp * 0.05);
            e.hp -= hurt;
            emit({ type: 'dmg', src: allies[0].key, tgt: e.key, amount: Math.round(hurt), el: 'Geo', crit: false, kind: 'reaction' });
          } else {
            say(e, 'Golpe de tierra', 'Geo');
            for (const a of front) damageAlly(a, e.def.atk * 2, e);
          }
        }
        break;
      case 'fantasmal':
        if (t >= Number(st.boostAt)) {
          st.boostAt = t + 10;
          st.boostUntil = t + 5;
          say(e, '+20% de daño', 'Hydro');
        }
        break;
      case 'iridiscente':
        if (t >= Number(st.rotate)) {
          st.rotate = t + 7.5;
          const options = (['Anemo', 'Geo', 'Pyro', 'Hydro', 'Electro', 'Cryo', 'Dendro'] as Element[]).filter((x) => x !== e.immuneEl);
          const el = pickEl(options);
          e.immuneEl = el;
          setElement(e, el);
          say(e, `Rota a ${el}`, el);
          const hitAllies = allies.filter((a) => a.element === el && a.hp > 0);
          for (const a of hitAllies) {
            if (a.kit.skillCd) a.skillTimer = a.kit.skillCd * a.skillCdMult;
            if (a.kit.burstCd && a.burstTimer !== Infinity) a.burstTimer = a.kit.burstCd * a.burstCdMult;
            if (a.zone === 'on') damageAlly(a, e.def.atk * 1.1, e);
          }
        }
        break;
      case 'rey':
        if (st.evadeEnd && t >= Number(st.evadeEnd)) {
          st.evadeEnd = 0;
          e.evade = 0.2;
          stun(e, 15, 0.2);
        }
        break;
      case 'fatuiElite':
        if (st.shieldAt && t >= Number(st.shieldAt)) {
          st.shieldAt = 0;
          giveShield(e, { el: e.def.element ?? 'Electro', hp: e.maxHp * 0.25, absorb: false, dr: 0.3, stun: 10, bonus: 0.1 });
        }
        break;
      case 'senor':
        if (t >= Number(st.cycle)) {
          st.cycle = t + 20;
          if (e.eshield) {
            say(e, 'Golpe Nocheescarcha', e.atkEl);
            for (const a of onField()) if (a.hp > 0) damageAlly(a, e.def.atk * 1.7, e);
          }
          e.eshield = { el: 'Cryo', hp: 8, max: 8, absorb: false, dr: 0.1, charges: 8, maxCharges: 8, chargeOn: 'lunar', stun: 10, bonus: 0.3 };
          say(e, 'Escudo lunar', 'Cryo');
        }
        break;
      case 'raskolnikov':
        if (!st.channel && t >= Number(st.channelAt) && t >= (e.stunUntil ?? 0)) {
          st.channel = true;
          st.channelEnd = t + 30;
          st.zap = t + 2;
          e.eshield = { el: 'Electro', hp: 30, max: 30, absorb: true, dr: 0, charges: 30, maxCharges: 30, chargeOn: 'hit', stun: 10, bonus: 0 };
          setElement(e, 'Electro');
          say(e, 'Canaliza un escudo Electro', 'Electro');
        } else if (st.channel) {
          if (t >= Number(st.zap)) {
            st.zap = t + 2;
            const front = onField();
            if (front.length) damageAlly(front[Math.floor(rng.next() * front.length)], e.def.atk * 0.8, e);
          }
          if (t >= Number(st.channelEnd)) {
            st.channel = false;
            st.channelAt = t + 15;
            e.eshield = null;
            setElement(e, 'Pyro');
          }
        }
        break;
    }
  };
  /** Marcas de los Acechadores: daño por segundo hasta que expiren o te curen. */
  const tickMarks = () => {
    for (const a of allies) {
      if (a.hp <= 0 || Number(a.flags.markUntil ?? 0) <= t) continue;
      if (t >= Number(a.flags.markNext)) {
        a.flags.markNext = t + 1;
        const by = enemies.find((x) => x.key === a.flags.markBy) ?? enemies[0];
        const dmg = a.maxHp * Number(a.flags.markPct);
        a.hp -= dmg;
        emit({ type: 'hurt', src: by.key, tgt: a.key, amount: Math.round(dmg) });
        if (a.hp <= 0) revive(a);
      }
    }
  };
  for (const e of enemies) initEnemy(e);

  for (const a of allies) if (a.active) a.kit.onStart?.(ctx, a);

  snapshot();

  let nextFrame = FRAME_EVERY;
  let firstAttackDone = false;

  while (t < timeLimit) {
    if (!enemies.some((e) => e.alive)) break;
    t += DT;

    for (const e of enemies) {
      if (!e.alive) continue;
      if (e.aura && t >= e.auraUntil) e.aura = null;
      if (!e.aura && e.element && e.element !== 'Anemo' && e.element !== 'Geo' && t >= e.auraUntil && t >= e.auraLockUntil) {
        e.aura = e.element;
        e.auraUntil = Infinity;
      }
    }

    for (const a of allies) {
      a.stamina = Math.min(STAMINA_MAX, a.stamina + STAMINA_REGEN * DT);
      if (a.imbue && t >= a.imbueUntil) a.imbue = null;
      const kit = a.kit;

      if (a.active && kit.skill && kit.skillCd) {
        const cd = Math.max(1, kit.skillCd * a.skillCdMult * (a.flags.natlanMedal && nightsoul(a) ? 1 - BOND_VALUES.natlan.medalCdr : 1) - a.skillCdFlat);
        const maxCharges = kit.skillCharges ?? 1;
        if (a.skillCharges < maxCharges) {
          a.skillTimer -= DT;
          if (a.skillTimer <= 0) {
            a.skillCharges++;
            a.skillTimer = cd;
          }
        }
        if (a.skillCharges > 0 && t >= Number(a.flags.nextSkillUse ?? 0) && ctx.front()) {
          emit({ type: 'cast', src: a.key, ability: 'skill' });
          kit.skill(ctx, a);
          a.skillCharges--;
          a.flags.nextSkillUse = t + 1;
          itemOnSkill(a);
        }
      }
      if (a.active && kit.burst && (kit.burstCd || kit.burstOnce)) {
        a.burstTimer -= DT;
        if (a.burstTimer <= 0 && ctx.front()) {
          emit({ type: 'cast', src: a.key, ability: 'burst' });
          kit.burst(ctx, a);
          a.burstTimer = kit.burstOnce ? Infinity : kit.burstCd! * a.burstCdMult;
        }
      }

      // Solo los On-Field atacan. Los Off-Field nunca atacan ni reciben golpes.
      if (a.zone !== 'on') continue;
      a.attackTimer -= DT * (1 + atkSpeedOf(a));
      if (a.attackTimer > 0) continue;
      a.attackTimer = 1;
      const target = ctx.front();
      if (!target) continue;
      if (!firstAttackDone) {
        firstAttackDone = true;
        for (const fn of team.firstAttackHooks) fn();
      }
      a.normalCount++;
      // Corrientes Eléctricas: 5% de reiniciar la habilidad (enfriamiento: 30 s).
      if (hasItem(a, 'corrientes') && a.active && kit.skill && t >= Number(a.flags.corrientesNext ?? 0) && rng.next() < 0.05) {
        a.flags.corrientesNext = t + 30;
        a.skillCharges = Math.max(a.skillCharges, 1);
        a.flags.nextSkillUse = 0;
      }
      if (a.active && kit.charged === 'stamina') {
        const free = t < Number(a.flags.freeChargedUntil ?? -1);
        if (free || a.stamina >= CHARGED_COST) {
          if (!free) a.stamina -= CHARGED_COST;
          const cb = t < Number(a.flags.chargedBonusUntil ?? -1) ? Number(a.flags.chargedBonus ?? 0) : 0;
          hit(a, target, 1.5 * (1 + cb), a.element, { kind: 'charged' });
          continue;
        }
      }
      if (a.active && kit.charged === 'neuvillette' && a.normalCount % 3 === 0) {
        hit(a, target, 1.5, 'Hydro', { kind: 'charged' });
        ctx.selfDamage(a, a.maxHp * 0.05);
        const orbs = Number(a.flags.orbs ?? 0);
        if (orbs >= 3 && a.hp < a.maxHp * 0.7) {
          a.flags.orbs = orbs - 3;
          heal(a, a.maxHp * 0.3);
        }
        continue;
      }
      // Personajes cuyos ataques normales siempre hacen daño de su elemento.
      const el = (a.active && kit.normalElement ? kit.normalElement(ctx, a) : a.imbue) ?? (ELEMENTAL_NORMALS.has(a.charId) ? a.element : null);
      hit(a, target, 1, el, {
        kind: 'normal',
        apply: el ? a.normalCount % 3 === 0 : false,
      });
      if (a.active) kit.onNormal?.(ctx, a, target);
      if (a === onField()[0]) for (const fn of team.leadAttackHooks) fn(target);
      // Mitternachts Waltz: Oz ataca en sincronía con Fischl.
      if (run.waltz && a.charId === 'fischl')
        hit(a, target, 0.6, 'Electro', {
          kind: 'passive',
          apply: a.normalCount % 3 === 0,
        });
    }

    for (const c of cores) {
      if (c.spent || t < c.at + (team.nilouBloom ? 2 : 6)) continue;
      c.spent = true;
      const tgt = enemies.find((e) => e.alive && !e.st?.immune) ?? enemies.find((e) => e.alive);
      if (tgt) {
        emit({
          type: 'react',
          src: c.owner.key,
          tgt: tgt.key,
          name: 'Núcleo Dendro',
          el: 'Dendro',
        });
        for (const e of aliveEnemies()) applyRaw(c.owner, e, transformative(c.owner, team.nilouBloom ? 3 : 1.5), { el: 'Dendro', kind: 'reaction' });
      }
    }

    for (const tk of tickers) {
      if (t > tk.until + 1e-9) continue;
      tk.timer -= DT;
      if (tk.timer <= 1e-9) {
        tk.timer = tk.interval;
        tk.fn();
      }
    }

    for (const d of dots) {
      if (t > d.until || !d.target.alive) continue;
      d.timer -= DT;
      if (d.timer <= 0) {
        d.timer = 1;
        const bonus = d.burning && t < team.burningBonusUntil ? 2.5 : 1;
        applyRaw(d.owner, d.target, d.perSecond * bonus, {
          el: d.burning ? 'Pyro' : 'Electro',
          kind: 'dot',
        });
      }
    }

    for (const tn of taunts) if (!tn.ended && t >= tn.until) endTaunt(tn);

    const slow = t < slowUntil ? 1 - BOND_VALUES.boreas.slow : 1;
    tickMarks();
    for (const e of enemies) {
      if (!e.alive) continue;
      enemyTick(e);
      if (!e.alive || t < e.frozenUntil || t < e.petrifiedUntil || t < (e.stunUntil ?? 0) || e.st?.channel || e.st?.immune) continue;
      e.attackTimer -= DT * slow * (t < Number(e.st?.slowUntil ?? 0) ? 0.9 : 1);
      if (e.attackTimer > 0) continue;
      e.attackTimer = e.def.interval;
      const taunt = taunts.find((tn) => !tn.ended);
      if (taunt) {
        taunt.hp -= e.def.atk;
        emit({
          type: 'hurt',
          src: e.key,
          tgt: 'taunt',
          amount: Math.round(e.def.atk),
        });
        if (taunt.hp <= 0) endTaunt(taunt);
        continue;
      }
      const front = onField();
      if (!front.length) continue;
      // Pararrayos: atrae los ataques de todos los enemigos.
      const rod = front.find((x) => hasItem(x, 'pararrayos'));
      const targets = e.def.aoe ? front : [rod ?? front[0]];
      const boost = t < Number(e.st?.boostUntil ?? 0) ? 1.2 : 1;
      for (const a of targets) {
        damageAlly(a, e.def.atk * boost, e);
        // Acechadores: marcan al personaje atacado.
        const mark = MARKS[e.def.ability ?? ''];
        if (mark && a.hp > 0) {
          a.flags.markUntil = t + mark.dur;
          a.flags.markPct = mark.pct;
          a.flags.markNext = t + 1;
          a.flags.markBy = e.key;
        }
      }
      // Pyronado: daña al enemigo que ataque al personaje que rodea.
      if (team.pyronadoOwner && t < team.pyronadoUntil && team.pyronadoTarget && targets.includes(team.pyronadoTarget)) {
        hit(team.pyronadoOwner, e, 1.25, 'Pyro', { kind: 'burst' });
      }
    }

    if (t >= nextFrame - 1e-9) {
      snapshot();
      nextFrame += FRAME_EVERY;
    }
  }
  snapshot();

  const totalMax = enemies.reduce((s, e) => s + e.maxHp, 0);
  const dealt = enemies.reduce((s, e) => s + (e.maxHp - Math.max(0, e.hp)), 0);
  const won = enemies.every((e) => !e.alive);
  return {
    won,
    completion: won ? 1 : Math.min(1, dealt / totalMax),
    duration: Math.round(t * 10) / 10,
    timeLimit,
    revives,
    frames,
    events,
    allyInfo: allies.map((a, i) => ({
      key: a.key,
      charId: a.charId,
      name: a.name,
      element: a.element,
      zone: a.zone,
      tier: input[i].tier,
      stars: input[i].rarity,
      active: a.active,
      kills: a.kills,
    })),
    enemyInfo: enemies.map((e) => ({
      key: e.key,
      name: e.name,
      element: e.def.element ?? e.atkEl ?? undefined,
      boss: !!e.def.boss,
      elite: !!e.def.elite,
    })),
    damageByAlly,
    rewards,
    fx,
  };
}
