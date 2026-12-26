import { tx } from './lang';
import { BASIC_ITEMS, combineItems, isAdvancedItem, isBasicItem, ITEM_BY_ID, MAX_ITEMS_PER_UNIT } from './items';
import {
  BENCH_SIZE,
  BOSS_LOSS_PENALTY,
  COPIES_TO_MERGE,
  COST,
  DAMAGE_PER_10_PERCENT,
  FIELD_SIZE,
  MADNESS_NODES_PER_PLANE,
  MAP,
  LOSS_PENALTY,
  LOSS_STREAK_BONUS,
  MAX_FREE_REFRESHES,
  MAX_LEVEL,
  MORA_PER_NODE,
  MORA_WIN,
  NODE_TIME,
  POOL_COPIES,
  REFRESH_COST,
  REWARD_RARITIES,
  SHOP_ODDS,
  SHOP_SIZE,
  START_HP,
  START_MORA,
  WIN_STREAK_BONUS,
  XP_BUY_AMOUNT,
  XP_BUY_COST,
  XP_PER_NODE,
  XP_TO_LEVEL,
} from './config';
import {
  GUILD_BY_ID,
  GUILD_MISSIONS,
  HAMMERS_PER_REWARD_NODE,
  LEY_BY_ID,
  LEY_DIFFICULTY,
  LEY_LINES,
  LEY_NODES,
  LEY_ODDS,
  MEDAL_NAME,
  runModsFrom,
  type LeyRarity,
} from './leylines';
import { BLESSING_BY_ID, BLESSING_CHANCE, BLESSINGS } from './blessings';
import { BOND_VALUES, bondLevel, computeBonds } from './bonds';
import { buildTeam, simulateCombat, type CombatAllyInput, type CombatResult } from './combat';
import { CHARACTERS, charsOfRarity, getChar } from './data';
import { encounterFor, nodeInfo, rollTribes } from './enemies';
import { Rng } from './rng';
import type { GameState, GuildState, NodeOutcome, Rarity, RunCounters, Tier, Unit, Zone } from './types';

export type Result<T = GameState> = { ok: true; state: T } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });
const ok = (state: GameState): Result => ({ ok: true, state });
const clone = (s: GameState): GameState => structuredClone(s);

function withRng<T>(s: GameState, fn: (rng: Rng) => T): T {
  const rng = new Rng(s.rngState);
  const out = fn(rng);
  s.rngState = rng.state;
  return out;
}

// ---------- Consultas ----------

// Trueque Básico: 4 espacios en el campo desde el nivel 1.
export const fieldCapacity = (s: GameState) => Math.max(FIELD_SIZE[s.level - 1], hasLey(s, 'trueque') ? 4 : 0);
export const xpNeeded = (s: GameState) => (s.level >= MAX_LEVEL ? 0 : XP_TO_LEVEL[s.level - 1]);
export const fieldCharIds = (s: GameState) => s.field.map((f) => s.units[f.uid].charId);
export const hasLey = (s: GameState, id: string) => s.leyLines.includes(id);
/** Lazo al que se une Nefer: Sumeru o Nod Krai, el que tenga más miembros en el campo. */
export function neferBond(s: GameState): 'sumeru' | 'nodkrai' {
  let sum = 0;
  let nod = 0;
  for (const f of s.field) {
    const u = s.units[f.uid];
    if (u.charId === 'nefer') continue;
    const b = [...getChar(u.charId).bonds, ...(s.equipment[f.uid] ? [s.equipment[f.uid]] : [])];
    if (b.includes('sumeru')) sum++;
    if (b.includes('nodkrai')) nod++;
  }
  if (nod === sum) return s.neferChoice ?? 'sumeru';
  return nod > sum ? 'nodkrai' : 'sumeru';
}

export function setNeferChoice(state: GameState, bond: 'sumeru' | 'nodkrai'): Result {
  const s = clone(state);
  s.neferChoice = bond;
  return ok(s);
}

// ---------- Hexerei ----------

const isHexerei = (s: GameState, uid: number) => getChar(s.units[uid].charId).bonds.includes('hexerei') || s.equipment[uid] === 'hexerei';
/** Los 2 elegidos de Hexerei en el campo (si faltan, se completan con los primeros). */
export function hexereiChosen(s: GameState): number[] {
  const on = s.field.map((f) => f.uid).filter((u) => isHexerei(s, u));
  const chosen = (s.hexerei ?? []).filter((u) => on.includes(u));
  for (const u of on) if (chosen.length < BOND_VALUES.hexerei.chosen && !chosen.includes(u)) chosen.push(u);
  return chosen.slice(0, BOND_VALUES.hexerei.chosen);
}
export const hexereiOnField = (s: GameState) => s.field.map((f) => f.uid).filter((u) => isHexerei(s, u));

/** Cambia uno de los 2 elegidos de Hexerei (slot 0 o 1). */
export function setHexereiChoice(state: GameState, slot: number, uid: number): Result {
  if (!hexereiOnField(state).includes(uid)) return fail(tx('Ese personaje no es Hexerei o no está en el campo.'));
  const s = clone(state);
  const cur = hexereiChosen(s);
  const other = cur[1 - slot];
  if (other === uid) cur[1 - slot] = cur[slot];
  cur[slot] = uid;
  s.hexerei = cur.filter((u) => u !== undefined);
  return ok(s);
}

/** Lazos extra de una unidad: su medalla y, para Nefer, el lazo al que se une. */
export function unitExtraBonds(s: GameState, uid: number): string[] {
  const out: string[] = [];
  if (s.equipment[uid]) out.push(s.equipment[uid]);
  if (s.units[uid]?.charId === 'nefer') out.push(neferBond(s));
  // Viajero: se une al lazo de la región elegida. Furina: al lazo de su modo.
  const cid = s.units[uid]?.charId;
  if (cid === 'viajero') out.push(s.viajeroRegion ?? 'mondstadt');
  if (cid === 'furina') out.push(s.furina?.mode === 'ousia' ? 'arconte' : 'fontaine');
  // Doble Hogar: Bennett también es de Mondstadt.
  if (cid === 'bennett' && hasLey(s, 'doblehogar')) out.push('mondstadt');
  // Canción Lunar: todos pasan a ser de Nod Krai.
  if (hasBlessing(s, 'cancion') && !getChar(s.units[uid].charId).bonds.includes('nodkrai') && !out.includes('nodkrai')) out.push('nodkrai');
  return out;
}

/** Lazos extra de las unidades en el campo, por personaje. */
export function fieldExtraBonds(s: GameState): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const f of s.field) {
    const extra = unitExtraBonds(s, f.uid);
    if (extra.length) (out[s.units[f.uid].charId] ??= []).push(...extra);
  }
  return out;
}
export const currentBonds = (s: GameState) => {
  // Deserción: el primer personaje del campo no cuenta para los lazos.
  if (hasLey(s, 'desercion') && s.field.length) {
    const rest = { ...s, field: s.field.slice(1) };
    return computeBonds(fieldCharIds(rest), fieldExtraBonds(rest), hasLey(s, 'trueque'));
  }
  return computeBonds(fieldCharIds(s), fieldExtraBonds(s), hasLey(s, 'trueque'));
};
/** Espacios usados en el campo (Shenhe no ocupa espacio con Artes Espirituales). */
export function fieldUsed(s: GameState): number {
  const freeShenhe = hasLey(s, 'espirituales') && s.field.some((f) => s.units[f.uid].charId === 'shenhe') ? 1 : 0;
  // Cocina a Alta y Baja Presión: Xiangling y Escoffier no ocupan espacio.
  const cocina = hasLey(s, 'cocina') ? ['xiangling', 'escoffier'].filter((id) => s.field.some((f) => s.units[f.uid].charId === id)).length : 0;
  return s.field.length - freeShenhe - cocina;
}
/**
 * La unidad entra al campo sin ocupar espacio: Shenhe con Artes Espirituales, o Xiangling y
 * Escoffier con Cocina a Alta y Baja Presión (una de cada una).
 */
function entersFree(s: GameState, uid: number): boolean {
  const id = s.units[uid].charId;
  const free = (hasLey(s, 'espirituales') && id === 'shenhe') || (hasLey(s, 'cocina') && (id === 'xiangling' || id === 'escoffier'));
  return free && !s.field.some((f) => f.uid !== uid && s.units[f.uid].charId === id);
}
/** Lazos de una unidad, incluida su medalla. */
export function unitBonds(s: GameState, uid: number): string[] {
  const u = s.units[uid];
  const m = s.equipment[uid];
  return [...getChar(u.charId).bonds, ...(m ? [m] : [])];
}

function newRun(): RunCounters {
  return {
    moraOnXp: 0,
    moraOnRefresh: 0,
    spentThisNode: false,
    refreshedWithMoraThisNode: false,
    riqueza: -1,
    largoPlazoPaid: false,
    alquimiaLeft: -1,
    dice: false,
    premium5Planes: [],
  };
}
function newBlessing(): GameState['blessing'] {
  return {
    offer: [],
    boughtThisNode: false,
    bought: [],
    columbinaTier: 0,
    animal: false,
    kuutar: false,
    carmesi: false,
  };
}
export const hasBlessing = (s: GameState, id: string) => s.blessing?.bought.includes(id) ?? false;

function newGuild(): GuildState {
  return { missions: {}, done: [] };
}

/** Completa campos que faltan en partidas guardadas con versiones anteriores. */
export function normalize(s: GameState): GameState {
  s.maxHp ??= START_HP;
  s.leyLines ??= [];
  s.leyOffer ??= null;
  s.enemyBuff ??= 0;
  s.medals ??= [];
  s.hammers ??= 0;
  s.equipment ??= {};
  s.run = { ...newRun(), ...(s.run ?? {}) };
  if (!s.guild || !('missions' in s.guild)) s.guild = newGuild();
  s.commission ??= null;
  s.commissions ??= [];
  s.tribes ??= rollTribes(s.seed);
  // Partidas guardadas con una comisión de 3 opciones pendiente: pasa al inventario.
  if (s.commission) {
    s.commissions.push(s.commission.premium ? 'premium' : 'normal');
    s.commission = null;
  }
  s.madness ??= [];
  s.sumeru ??= { points: 0, grade: 0 };
  s.diplomas ??= 0;
  s.yokai ??= { choice: null, changedPlane: -1, stacks: {}, bonus: 0 };
  s.yokai.bonus ??= Math.max(0, ...Object.values(s.yokai.stacks ?? {}));
  s.iudex ??= 0;
  s.rescate ??= { combats: 0, given: false };
  for (const c of CHARACTERS) s.pool[c.id] ??= c.id === 'mavuika' ? 1 : POOL_COPIES[c.rarity];
  s.hexerei ??= [];
  s.triLunar ??= null;
  s.neferChoice ??= 'sumeru';
  s.unlocked ??= [];
  s.shopTier ??= s.shop.map(() => 1);
  s.blessing ??= newBlessing();
  s.unitBonus ??= {};
  s.unitStats ??= {};
  s.viajeroRegion ??= 'mondstadt';
  s.furina ??= { mode: 'pneuma', streak: 0, given: false };
  s.profesora ??= {
    student: null,
    training: 'fuerza',
    progress: 0,
    completed: 0,
    changedAt: 0,
  };
  s.mecanica ??= 'calculos';
  s.potions ??= [];
  s.items ??= [];
  s.unitItems ??= {};
  s.potionUsed ??= {};
  s.arlecchinoGiven ??= false;
  return s;
}

/** Gasta Mora y actualiza los contadores de Líneas Ley y misiones. */
function spendMora(s: GameState, amount: number, kind: 'buy' | 'refresh' | 'xp') {
  if (amount <= 0) return;
  s.mora -= amount;
  s.run.spentThisNode = true;
  if (kind === 'refresh') {
    s.run.moraOnRefresh += amount;
    s.run.refreshedWithMoraThisNode = true;
  }
  if (kind === 'xp') s.run.moraOnXp += amount;
  if (s.run.riqueza >= 0) {
    s.run.riqueza = -1;
    s.log.push(tx('Líneas Ley de Riqueza: usaste Mora, el efecto se pierde.'));
  }
  forEachActive(s, (p) => {
    p.noMoraNodes = 0;
    if (kind === 'refresh') p.noRefreshNodes = 0;
  });
}

/** Cuántas copias base representa una unidad (para vender y devolver al pool). */
export function copiesIn(unit: Unit): number {
  const n = COPIES_TO_MERGE(getChar(unit.charId).rarity);
  return n ** (unit.tier - 1);
}

export function sellValue(unit: Unit): number {
  return copiesIn(unit) * COST[getChar(unit.charId).rarity];
}

// ---------- Inicio ----------

export function newGame(seed: number = Date.now() % 2147483647): GameState {
  const pool: Record<string, number> = {};
  for (const c of CHARACTERS) pool[c.id] = POOL_COPIES[c.rarity];
  pool.mavuika = 1; // Arconte en Crecimiento: una sola copia.
  const s: GameState = {
    seed,
    rngState: seed,
    nextUid: 1,
    node: 0,
    phase: 'shop',
    hp: START_HP,
    mora: START_MORA,
    level: 1,
    xp: 0,
    freeRefreshes: 0,
    units: {},
    bench: [],
    field: [],
    shop: [],
    shopLocked: false,
    pool,
    winStreak: 0,
    lossStreak: 0,
    adeptusChoice: null,
    madness: [],
    lastOutcome: null,
    log: [tx('¡Comienza la partida! Recibes 5 Mora y un personaje de 1★.')],
    maxHp: START_HP,
    leyLines: [],
    leyOffer: null,
    enemyBuff: 0,
    medals: [],
    hammers: 0,
    equipment: {},
    run: newRun(),
    guild: newGuild(),
    commission: null,
    commissions: [],
    tribes: rollTribes(seed),
    sumeru: { points: 0, grade: 0 },
    diplomas: 0,
    yokai: { choice: null, changedPlane: -1, stacks: {}, bonus: 0 },
    iudex: 0,
    rescate: { combats: 0, given: false },
    hexerei: [],
    triLunar: null,
    neferChoice: 'sumeru',
    unlocked: [],
    shopTier: [],
    blessing: newBlessing(),
    unitBonus: {},
    unitStats: {},
    viajeroRegion: 'mondstadt',
    furina: { mode: 'pneuma', streak: 0, given: false },
    profesora: {
      student: null,
      training: 'fuerza',
      progress: 0,
      completed: 0,
      changedAt: 0,
    },
    mecanica: 'calculos',
    potions: [],
    items: [],
    unitItems: {},
    potionUsed: {},
    arlecchinoGiven: false,
  };
  // Locura: nodos al azar de los Planos 2 y 3 (nunca de Recompensa).
  s.madness = withRng(s, (rng) => {
    const out: number[] = [];
    for (const plane of [1, 2]) {
      const options = MAP[plane].map((type, i) => ({ type, node: plane * 6 + i })).filter((n) => n.type !== 'recompensa');
      for (let k = 0; k < MADNESS_NODES_PER_PLANE && options.length; k++) out.push(options.splice(rng.int(options.length), 1)[0].node);
    }
    return out.sort((a, b) => a - b);
  });
  // Personaje gratis de 1★: va directo al campo.
  const free = withRng(s, (rng) => rng.pick(charsOfRarity(1)).id);
  const uid = addUnit(s, free);
  s.bench = s.bench.filter((u) => u !== uid);
  s.field.push({ uid, zone: 'on' });
  rollShop(s);
  return s;
}

// ---------- Tienda ----------

function rollRarity(s: GameState, rng: Rng): Rarity {
  const odds = SHOP_ODDS[s.level - 1];
  let r = rng.next() * 100;
  for (let i = 0; i < odds.length; i++) {
    if (r < odds[i]) return (i + 1) as Rarity;
    r -= odds[i];
  }
  return 1;
}

/** Peso en el sorteo de la tienda. Mavuika 3★ tiene una sola copia, pero sale tan seguido como un 3★ normal. */
function shopWeight(s: GameState, id: string): number {
  const n = s.pool[id] ?? 0;
  if (id === 'mavuika' && n > 0) return POOL_COPIES[3];
  return n;
}

function pickFromPool(s: GameState, rng: Rng, rarity: Rarity): string | null {
  for (let r = rarity; r >= 1; r--) {
    const unlocked = (s.unlocked ?? []).map(getChar).filter((c) => c.rarity === r);
    const options = [...charsOfRarity(r as Rarity), ...unlocked].filter((c) => s.pool[c.id] > 0 && !uniqueOwned(s, c.id));
    const total = options.reduce((sum, c) => sum + shopWeight(s, c.id), 0);
    if (total === 0) continue;
    let x = rng.next() * total;
    for (const c of options) {
      if (x < shopWeight(s, c.id)) return c.id;
      x -= shopWeight(s, c.id);
    }
  }
  return null;
}

/** Devuelve al pool lo que había en la tienda y saca 5 personajes nuevos. */
function rollShop(s: GameState, only?: { rarity: Rarity; tier: number }) {
  for (const id of s.shop) if (id) s.pool[id]++;
  s.shop = withRng(s, (rng) => {
    const out: (string | null)[] = [];
    for (let i = 0; i < SHOP_SIZE; i++) {
      const id = pickFromPool(s, rng, only ? only.rarity : rollRarity(s, rng));
      if (id) s.pool[id]--;
      out.push(id);
    }
    return out;
  });
  s.shopTier = s.shop.map(() => only?.tier ?? 1);
  // Una bendición de Tier 1 o 2 en la tienda se mantiene en el espacio de la derecha.
  if (s.blessing?.offer.length === 1) {
    const last = s.shop.length - 1;
    if (s.shop[last]) s.pool[s.shop[last]!]++;
    s.shop[last] = null;
  }
}

// ---------- Bendiciones lunares de Columbina ----------

/** Bendiciones que se pueden ofrecer: del Tier de Columbina (y menores), sin repetir, con algo que dar. */
function blessingPool(s: GameState, tier: number) {
  return BLESSINGS.filter((b) => {
    if (s.blessing.bought.includes(b.id)) return false;
    if (tier === 3 ? b.tier !== 3 : b.tier > tier) return false;
    if (b.gives && !b.gives.some((g) => CHARACTERS.some((c) => c.id === g.id))) return false;
    return true;
  });
}

/** Al iniciar cada nodo y al refrescar: 10% de que aparezca una bendición si Columbina participó en el último combate. */
export function rollBlessing(s: GameState) {
  s.blessing.offer = [];
  const tier = s.blessing.columbinaTier;
  if (!tier || s.blessing.boughtThisNode) return;
  if (withRng(s, (rng) => rng.next()) >= BLESSING_CHANCE) return;
  if (tier === 3 && blessingPool(s, 3).length) {
    // Tier 3: la tienda entera ofrece todas las bendiciones de Tier 3.
    for (const id of s.shop) if (id) s.pool[id]++;
    s.shop = s.shop.map(() => null);
    s.blessing.offer = blessingPool(s, 3).map((b) => b.id);
    s.log.push(tx('Columbina: la tienda ofrece las bendiciones de la Luna.'));
    return;
  }
  const pool = blessingPool(s, Math.min(tier, 2));
  if (!pool.length) return;
  const pick = withRng(s, (rng) => rng.pick(pool));
  const last = s.shop.length - 1;
  if (s.shop[last]) s.pool[s.shop[last]!]++;
  s.shop[last] = null;
  s.blessing.offer = [pick.id];
  s.log.push(tx('Columbina ofrece una bendición lunar: {0}.', pick.name));
}

export function buyBlessing(state: GameState, id: string): Result {
  if (state.phase !== 'shop') return fail(tx('Solo en la fase de tienda.'));
  if (!state.blessing.offer.includes(id)) return fail(tx('Esa bendición no está en la tienda.'));
  if (state.blessing.boughtThisNode) return fail(tx('Solo puedes comprar una bendición por fase de tienda.'));
  const def = BLESSING_BY_ID[id];
  if (state.mora < def.cost) return fail(tx('Necesitas {0} Mora.', def.cost));
  const s = clone(state);
  if (def.cost) spendMora(s, def.cost, 'buy');
  s.blessing.bought.push(id);
  s.blessing.boughtThisNode = true;
  s.blessing.offer = [];
  const msgs: string[] = [];
  for (const g of def.gives ?? []) if (CHARACTERS.some((c) => c.id === g.id)) msgs.push(grantUnit(s, g.id, g.tier as Tier));
  switch (id) {
    case 'vergel':
      s.hp = Math.min(s.maxHp, s.hp + 2);
      break;
    case 'kuuhenki':
      s.mora += 1;
      break;
    case 'animal':
      s.blessing.animal = true;
      break;
    case 'kuutar':
      s.blessing.kuutar = true;
      break;
    case 'carmesi':
      s.blessing.carmesi = true;
      break;
    case 'kuuvaki':
      rollShop(s, { rarity: 3, tier: 1 });
      break;
    case 'herencia':
      rollShop(s, { rarity: 4, tier: 2 });
      break;
    case 'escarchada':
      rollShop(s, { rarity: 5, tier: 1 });
      break;
    case 'festival':
      for (const c of CHARACTERS) if (c.bonds.includes('nodkrai') && c.id !== 'columbina') msgs.push(grantUnit(s, c.id, 3));
      break;
    case 'ninkiggia':
      s.mora += 80;
      s.hp = Math.min(s.maxHp, s.hp + 100);
      break;
  }
  s.log.push(tx('Bendición lunar: {0}.{1}', def.name, msgs.length ? ' ' + msgs.join(' ') : ''));
  checkGuild(s);
  return ok(s);
}

/** Precio de un espacio de la tienda (Tier 2 = 3 copias). */
export const slotCost = (s: GameState, slot: number) => {
  const id = s.shop[slot];
  return id ? COST[getChar(id).rarity] * COPIES_TO_MERGE(getChar(id).rarity) ** ((s.shopTier?.[slot] ?? 1) - 1) : 0;
};

export function refreshShop(state: GameState): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes refrescar en la fase de tienda.'));
  if ((state.blessing?.offer.length ?? 0) > 1) return fail(tx('La tienda está ocupada por las bendiciones de Tier 3: elige una primero.'));
  const s = clone(state);
  if (s.freeRefreshes > 0) s.freeRefreshes--;
  else if (s.mora >= refreshCost(s)) spendMora(s, refreshCost(s), 'refresh');
  else return fail(tx('Necesitas {0} Mora para refrescar.', refreshCost(s)));
  s.shopLocked = false;
  // Refrescar también es una tirada de bendición: la tienda entera se vuelve a sacar.
  s.blessing.offer = [];
  rollShop(s);
  rollBlessing(s);
  s.run.refreshesThisNode = (s.run.refreshesThisNode ?? 0) + 1;
  refreshLeyEffects(s);
  checkGuild(s);
  return ok(s);
}

/** "Lock-In" y Patriotidad: actúan al refrescar la tienda. */
function refreshLeyEffects(s: GameState) {
  const n = s.run.refreshesThisNode ?? 0;
  if (hasLey(s, 'lockin') && n >= 7 && s.run.lockinUsedNode !== s.node) {
    s.run.lockinUsedNode = s.node;
    rollShop(s, { rarity: 5, tier: 1 });
    s.log.push(tx('"Lock-In": ¡la tienda ofrece personajes de 5★!'));
  }
  if (hasLey(s, 'patriotidad') && n % 2 === 0 && s.field.length) {
    const lead = getChar(s.units[s.field[0].uid].charId);
    const bond = lead.bonds[0];
    if (bond) {
      const options = CHARACTERS.filter((c) => c.bonds.includes(bond) && !c.obtain && c.id !== lead.id && (s.pool[c.id] ?? 0) > 0 && !uniqueOwned(s, c.id));
      if (options.length) {
        const pick = withRng(s, (rng) => rng.pick(options)).id;
        const slot = s.shop.findIndex((x) => x !== null);
        if (slot >= 0) {
          s.pool[s.shop[slot]!]++;
          s.shop[slot] = pick;
          s.shopTier[slot] = 1;
          s.pool[pick]--;
          s.log.push(tx('Patriotidad: la tienda ofrece a {0}.', getChar(pick).name));
        }
      }
    }
  }
}

/** Coste en Mora de refrescar la tienda (con el descuento de Nod Krai). */
export function refreshCost(s: GameState): number {
  return Math.max(0, REFRESH_COST - nodKraiDiscount(s));
}

function nodKraiDiscount(s: GameState): number {
  const lvl = bondLevel(currentBonds(s), 'nodkrai');
  return lvl >= 0 ? BOND_VALUES.nodkrai.refreshDiscount[lvl] : 0;
}

export function toggleLock(state: GameState): Result {
  const s = clone(state);
  s.shopLocked = !s.shopLocked;
  return ok(s);
}

function addUnit(s: GameState, charId: string, tier: Tier = 1): number {
  const uid = s.nextUid++;
  s.units[uid] = { uid, charId, tier };
  s.bench.push(uid);
  return uid;
}

/** Fusiona copias iguales (3, o 2 en 5★) en un Tier superior, en cadena. */
function mergeAll(s: GameState): string[] {
  const messages: string[] = [];
  let merged = true;
  while (merged) {
    merged = false;
    const owned = [...s.field.map((f) => f.uid), ...s.bench];
    const groups: Record<string, number[]> = {};
    for (const uid of owned) {
      const u = s.units[uid];
      if (u.tier >= 3 || u.locked) continue;
      const key = `${u.charId}:${u.tier}`;
      (groups[key] ??= []).push(uid);
    }
    for (const [key, uids] of Object.entries(groups)) {
      const [charId, tierStr] = key.split(':');
      const need = COPIES_TO_MERGE(getChar(charId).rarity);
      if (uids.length < need) continue;
      const used = uids.slice(0, need);
      // La unidad mejorada queda donde estaba la primera que esté en el campo (si hay).
      const keep = used.find((u) => s.field.some((f) => f.uid === u)) ?? used.find((u) => s.equipment[u]) ?? used[0];
      for (const u of used) {
        if (u === keep) continue;
        // La medalla de una copia que se fusiona vuelve al inventario (o pasa a la unidad mejorada).
        if (s.yokai?.choice === u) s.yokai.choice = keep;
        const m = s.equipment[u];
        if (m) {
          if (!s.equipment[keep] && !getChar(charId).bonds.includes(m)) s.equipment[keep] = m;
          else s.medals.push(m);
          delete s.equipment[u];
        }
        // Sus objetos pasan a la unidad mejorada si caben; si no, vuelven al inventario.
        for (const it of s.unitItems[u] ?? []) {
          const kept = (s.unitItems[keep] ??= []);
          if (freeItemSlots(s, keep) > 0) kept.push(it);
          else s.items.push(it);
        }
        delete s.unitItems[u];
        s.field = s.field.filter((f) => f.uid !== u);
        s.bench = s.bench.filter((b) => b !== u);
        delete s.units[u];
      }
      s.units[keep].tier = (Number(tierStr) + 1) as Tier;
      messages.push(tx('{0} sube a Tier {1}', getChar(charId).name, s.units[keep].tier));
      merged = true;
      break;
    }
  }
  return messages;
}

function wouldMerge(s: GameState, charId: string): boolean {
  const need = COPIES_TO_MERGE(getChar(charId).rarity);
  const owned = [...s.field.map((f) => f.uid), ...s.bench].map((u) => s.units[u]);
  return owned.filter((u) => u.charId === charId && u.tier === 1).length >= need - 1;
}

export function buy(state: GameState, slot: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes comprar en la fase de tienda.'));
  const id = state.shop[slot];
  if (!id) return fail(tx('Ese espacio está vacío.'));
  const tier = (state.shopTier?.[slot] ?? 1) as Tier;
  const cost = slotCost(state, slot);
  if (state.mora < cost) return fail(tx('Necesitas {0} Mora.', cost));
  if (state.bench.length >= BENCH_SIZE && !(tier === 1 && wouldMerge(state, id))) return fail(tx('La banca está llena.'));
  const s = clone(state);
  spendMora(s, cost, 'buy');
  s.shop[slot] = null;
  let got = tier;
  // Refuerzos Poderosos: el próximo 4★ llega en Tier 2.
  if (s.run.refuerzos && getChar(id).rarity === 4 && tier === 1) {
    s.run.refuerzos = false;
    got = 2;
    s.log.push(tx('Refuerzos Poderosos: {0} llega en Tier 2.', getChar(id).name));
  }
  if (got > 1) s.pool[id] = Math.max(0, s.pool[id] - (COPIES_TO_MERGE(getChar(id).rarity) ** (got - 1) - 1));
  addUnit(s, id, got);
  s.log.push(...mergeAll(s));
  checkGuild(s);
  return ok(s);
}

export function sell(state: GameState, uid: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes vender en la fase de tienda.'));
  const unit = state.units[uid];
  if (!unit) return fail(tx('Esa unidad no existe.'));
  if (unit.charId === 'arlecchino') return fail(tx('Arlecchino no se puede vender.'));
  if (unit.locked) return fail(tx('{0} está bloqueada: no se puede vender.', getChar(unit.charId).name));
  const s = clone(state);
  s.mora += sellValue(unit);
  s.pool[unit.charId] += copiesIn(unit);
  if (s.equipment[uid]) {
    s.medals.push(s.equipment[uid]);
    s.log.push(tx('{0} vuelve al inventario.', MEDAL_NAME[s.equipment[uid]]));
    delete s.equipment[uid];
  }
  returnItems(s, uid);
  s.field = s.field.filter((f) => f.uid !== uid);
  s.bench = s.bench.filter((b) => b !== uid);
  delete s.units[uid];
  // Mavuika 3★: al vender la única copia, vuelve a la tienda (salvo que ya haya llegado a 5★).
  if (unit.charId === 'mavuika' && !uniqueOwned(s, 'mavuika')) s.pool.mavuika = 1;
  if (unit.charId === 'mavuika5') s.pool.mavuika = 0;
  return ok(s);
}

export function buyXp(state: GameState): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes comprar experiencia en la fase de tienda.'));
  if (state.level >= MAX_LEVEL) return fail(tx('Ya estás en el nivel máximo.'));
  const s = clone(state);
  if (hasLey(s, 'pacto')) {
    // Pacto de Sangre: la experiencia cuesta vida.
    if (s.hp <= PACTO_HP_COST) return fail(tx('Pacto de Sangre: necesitas más de {0} de vida.', PACTO_HP_COST));
    s.hp -= PACTO_HP_COST;
  } else {
    if (s.mora < XP_BUY_COST) return fail(tx('Necesitas {0} Mora.', XP_BUY_COST));
    spendMora(s, XP_BUY_COST, 'xp');
  }
  addXp(s, XP_BUY_AMOUNT);
  checkGuild(s);
  return ok(s);
}

function addXp(s: GameState, amount: number) {
  s.xp += amount;
  while (s.level < MAX_LEVEL && s.xp >= XP_TO_LEVEL[s.level - 1]) {
    s.xp -= XP_TO_LEVEL[s.level - 1];
    s.level++;
    s.log.push(tx('¡Subes a nivel {0}! Ahora caben {1} personajes en el campo.', s.level, FIELD_SIZE[s.level - 1]));
  }
  if (s.level >= MAX_LEVEL) s.xp = 0;
  if (hasLey(s, 'largoplazo') && !s.run.largoPlazoPaid && s.level >= 5) {
    s.run.largoPlazoPaid = true;
    s.mora += 30;
    s.log.push(tx('Inversión a Largo Plazo: +30 Mora por llegar a nivel 5.'));
  }
}

export const PACTO_HP_COST = 8;

// ---------- Campo ----------

export function moveToField(state: GameState, uid: number, zone: Zone = 'on'): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes mover personajes en la fase de tienda.'));
  if (!state.bench.includes(uid)) return fail(tx('Esa unidad no está en la banca.'));
  if (state.units[uid]?.locked) return fail(tx('{0} está bloqueada: no puede entrar al equipo.', getChar(state.units[uid].charId).name));
  if (!entersFree(state, uid) && fieldUsed(state) >= fieldCapacity(state))
    return fail(tx('El campo está lleno (nivel {0}: {1} personajes).', state.level, fieldCapacity(state)));
  const s = clone(state);
  s.bench = s.bench.filter((b) => b !== uid);
  s.field.push({ uid, zone });
  return ok(s);
}

export function moveToBench(state: GameState, uid: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes mover personajes en la fase de tienda.'));
  if (!state.field.some((f) => f.uid === uid)) return fail(tx('Esa unidad no está en el campo.'));
  if (state.bench.length >= BENCH_SIZE) return fail(tx('La banca está llena.'));
  const s = clone(state);
  s.field = s.field.filter((f) => f.uid !== uid);
  s.bench.push(uid);
  return ok(s);
}

export function setZone(state: GameState, uid: number, zone: Zone): Result {
  const s = clone(state);
  const slot = s.field.find((f) => f.uid === uid);
  if (!slot) return fail(tx('Esa unidad no está en el campo.'));
  slot.zone = zone;
  return ok(s);
}

/**
 * Arrastrar y soltar: lleva una unidad a On-Field, Off-Field o la banca, delante de `beforeUid`
 * (o al final si es null). Si el destino está lleno y se suelta sobre otra unidad, las intercambia.
 */
export function placeUnit(state: GameState, uid: number, dest: Zone | 'bench', beforeUid: number | null = null): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes mover personajes en la fase de tienda.'));
  if (!state.units[uid]) return fail(tx('Esa unidad no existe.'));
  if (uid === beforeUid) return ok(state);
  if (state.units[uid].locked && dest !== 'bench') return fail(tx('{0} está bloqueada: no puede entrar al equipo.', getChar(state.units[uid].charId).name));
  const s = clone(state);
  const fromField = s.field.find((f) => f.uid === uid);
  const benchIdx = s.bench.indexOf(uid);
  if (!fromField && benchIdx < 0) return fail(tx('Esa unidad no está en el campo ni en la banca.'));
  const target = beforeUid === null ? undefined : beforeUid;
  const targetSlot = target !== undefined ? s.field.find((f) => f.uid === target) : undefined;
  const targetBench = target !== undefined ? s.bench.indexOf(target) : -1;

  if (dest === 'bench') {
    if (fromField && s.bench.length >= BENCH_SIZE) {
      // Banca llena: intercambia con la unidad sobre la que se soltó.
      if (targetBench < 0) return fail(tx('La banca está llena.'));
      s.bench[targetBench] = uid;
      fromField.uid = target!;
      return ok(s);
    }
    if (fromField) s.field = s.field.filter((f) => f !== fromField);
    else s.bench.splice(benchIdx, 1);
    const at = targetBench >= 0 ? s.bench.indexOf(target!) : s.bench.length;
    s.bench.splice(at, 0, uid);
    return ok(s);
  }

  if (!fromField) {
    if (!entersFree(s, uid) && fieldUsed(s) >= fieldCapacity(s)) {
      // Campo lleno: intercambia con la unidad del campo sobre la que se soltó.
      if (!targetSlot) return fail(tx('El campo está lleno (nivel {0}: {1} personajes).', s.level, fieldCapacity(s)));
      s.bench[benchIdx] = targetSlot.uid;
      targetSlot.uid = uid;
      targetSlot.zone = dest;
      return ok(s);
    }
    s.bench.splice(benchIdx, 1);
  } else s.field = s.field.filter((f) => f !== fromField);
  const at = targetSlot ? s.field.indexOf(targetSlot) : s.field.length;
  s.field.splice(at, 0, { uid, zone: dest });
  return ok(s);
}

/** Pone a un personaje On-Field al frente (primero en el orden). */
export function moveToFront(state: GameState, uid: number): Result {
  const s = clone(state);
  const slot = s.field.find((f) => f.uid === uid);
  if (!slot) return fail(tx('Esa unidad no está en el campo.'));
  s.field = [slot, ...s.field.filter((f) => f.uid !== uid)];
  return ok(s);
}

export function setAdeptusChoice(state: GameState, charId: string | null): Result {
  const s = clone(state);
  s.adeptusChoice = charId;
  return ok(s);
}

// ---------- Combate ----------

export function canFight(s: GameState): string | null {
  if (s.phase !== 'shop') return tx('No estás en la fase de tienda.');
  if (!s.field.some((f) => f.zone === 'on')) return tx('Necesitas al menos un personaje On-Field.');
  const over = benchOverflow(s);
  if (over) return tx('La banca está excedida: vende o combina {0} {1} para poder combatir.', over, over === 1 ? tx('personaje') : tx('personajes'));
  return null;
}

/** Entradas de combate de los personajes del campo (con todos sus bonos). */
function fieldInputs(s: GameState): CombatAllyInput[] {
  const allies: CombatAllyInput[] = s.field.map((f) => ({
    charId: s.units[f.uid].charId,
    tier: s.units[f.uid].tier,
    zone: f.zone,
    extraBonds: unitExtraBonds(s, f.uid),
    // Yokai: el bono permanente lo lleva el elegido.
    permAtk: yokaiChosen(s) === f.uid && bondLevel(currentBonds(s), 'yokai') >= 0 ? s.yokai.bonus : 0,
    permHp: yokaiChosen(s) === f.uid && bondLevel(currentBonds(s), 'yokai') >= 0 ? s.yokai.bonus : 0,
    iudexStart: s.units[f.uid].charId === 'neuvillette' && bondLevel(currentBonds(s), 'iudex') >= 0 ? s.iudex : 0,
  }));
  const hexOn = bondLevel(currentBonds(s), 'hexerei') >= 0 ? hexereiChosen(s) : [];
  const ids = fieldCharIds(s);
  const samurai = hasLey(s, 'samurai') && ids.includes('kazuha') && ids.includes('ayaka');
  const guildBonus = guildStatBonus(s);
  s.field.forEach((f, i) => {
    const u = s.units[f.uid];
    // Deserción: el primero pierde sus lazos y gana +100% de ataque y defensa.
    if (i === 0 && hasLey(s, 'desercion')) {
      allies[i].deserter = true;
      allies[i].extraBonds = [];
      allies[i].permAtk = (allies[i].permAtk ?? 0) + 1;
      allies[i].permDef = (allies[i].permDef ?? 0) + 1;
    }
    // Carassius Auratus: Yoimiya ataca 50% más rápido y crece al iniciar cada Plano.
    if (u.charId === 'yoimiya' && hasLey(s, 'carassius')) {
      allies[i].atkSpeedBonus = 0.5;
      const g = 0.35 * (s.run.carassius ?? 0);
      allies[i].permAtk = (allies[i].permAtk ?? 0) + g;
      allies[i].permHp = (allies[i].permHp ?? 0) + g;
      allies[i].permDef = (allies[i].permDef ?? 0) + g;
    }
    if (u.stars) allies[i].rarity = u.stars;
    if (hexOn.includes(f.uid)) allies[i].hexerei = true;
    const add = (key: 'permAtk' | 'permHp' | 'permDef', v: number) => (allies[i][key] = (allies[i][key] ?? 0) + v);
    // Ofrendas de Kuutar: bono permanente de la unidad.
    const ub = s.unitBonus?.[f.uid] ?? 0;
    if (ub) {
      add('permAtk', ub);
      add('permDef', ub);
      add('permHp', ub);
    }
    // Gremio: cada misión completada da una parte igual del bono máximo del escalón activo,
    // solo a los miembros del lazo.
    if (guildBonus && [...unitBonds(s, f.uid), ...unitExtraBonds(s, f.uid)].includes('gremio')) {
      add('permAtk', guildBonus.atk);
      add('permDef', guildBonus.def);
    }
    // Canción Lunar: +50% ataque y defensa y +200 de Maestría.
    if (hasBlessing(s, 'cancion')) {
      add('permAtk', 0.5);
      add('permDef', 0.5);
      allies[i].emBonus = (allies[i].emBonus ?? 0) + 200;
    }
    // Viajero: elemento de su región. Furina: modo de Mascarada.
    if (u.charId === 'viajero') allies[i].element = BOND_VALUES.viajero.regions[s.viajeroRegion] as CombatAllyInput['element'];
    if (u.charId === 'furina') allies[i].furinaMode = s.furina.mode;
    // Poción de Sucrose tomada en este nodo (Alquimia++ la dobla).
    const potion = s.potionUsed?.[f.uid];
    if (potion) {
      allies[i].potion = potion;
      allies[i].potionMult = hasLey(s, 'alquimia') ? BOND_VALUES.pociones.alquimiaMult : 1;
    }
    // Profesora y Mecánica: bonos permanentes de la unidad.
    const us = s.unitStats?.[f.uid];
    if (us) {
      add('permAtk', us.atk ?? 0);
      add('permDef', us.def ?? 0);
      allies[i].permCritRate = us.cr ?? 0;
      allies[i].permCritDmg = us.cd ?? 0;
    }
    // Arte Samurái: con Kazuha y Ayaka en el campo, ambos ganan +25% de crítico y daño crítico.
    if (samurai && (u.charId === 'kazuha' || u.charId === 'ayaka')) {
      allies[i].permCritRate = (allies[i].permCritRate ?? 0) + 0.25;
      allies[i].permCritDmg = (allies[i].permCritDmg ?? 0) + 0.25;
    }
    // Resplandor Ascendente: +50% de daño a Hydro, Dendro, Electro y Geo.
    if (hasBlessing(s, 'resplandor') && ['Hydro', 'Dendro', 'Electro', 'Geo'].includes(allies[i].element ?? getChar(u.charId).element))
      allies[i].dmgBonus = 0.5;
    // Objetos equipados; Set de Artefactos: con 3 avanzados, +10% a todas sus estadísticas.
    const its = s.unitItems?.[f.uid] ?? [];
    if (its.length) allies[i].items = [...its];
    if (hasLey(s, 'set') && its.length >= 3 && its.every((x) => isAdvancedItem(x))) allies[i].setArtifacts = true;
    if (s.triLunar && s.triLunar.node === s.node && (s.triLunar.uid === f.uid || hasBlessing(s, 'revelacion'))) {
      const b = BOND_VALUES.trilunar.bonus;
      allies[i].permAtk = (allies[i].permAtk ?? 0) + b;
      allies[i].permHp = (allies[i].permHp ?? 0) + b;
      allies[i].permDef = (allies[i].permDef ?? 0) + b;
    }
  });
  return allies;
}

/** Simula el combate del nodo actual. No cambia el estado: el resultado se aplica con resolveNode. */
export function runCombat(s: GameState): CombatResult {
  const info = nodeInfo(s.node);
  const allies = fieldInputs(s);
  const adeptus = s.adeptusChoice ?? defaultAdeptus(s);
  const k = 1 + (s.enemyBuff ?? 0);
  const enemies = encounterFor(s.node, isMadness(s), s.tribes?.[nodeInfo(s.node).plane], s.seed).map((e) =>
    k === 1
      ? e
      : {
          ...e,
          hp: Math.round(e.hp * k),
          atk: Math.round(e.atk * k * 10) / 10,
          def: Math.round(e.def * k),
        },
  );
  return simulateCombat(allies, enemies, NODE_TIME[info.type], s.rngState ^ (s.node * 7919), adeptus, {
    ...runModsFrom(s.leyLines ?? []),
    animal: s.blessing?.animal,
  });
}

export interface StatLine {
  hp: number;
  atk: number;
  def: number;
  critRate: number;
  critDmg: number;
  em: number;
  amp: number;
}

/**
 * Estadísticas de una unidad: `base` sin ningún bono y `now` con todo lo que tiene ahora
 * (lazos del campo, Líneas Ley, medallas, bonos permanentes...). En la banca se calcula como si
 * fuera sola al campo, sin lazos.
 */
export function unitStatsView(s: GameState, uid: number): { base: StatLine; now: StatLine } | null {
  const u = s.units[uid];
  if (!u) return null;
  const slot = s.field.find((f) => f.uid === uid);
  const view = slot ? s : { ...s, field: [{ uid, zone: 'on' as const }] };
  const inputs = fieldInputs(view);
  const idx = view.field.findIndex((f) => f.uid === uid);
  const mods = { ...runModsFrom(s.leyLines ?? []), animal: s.blessing?.animal };
  const team = buildTeam(inputs, s.adeptusChoice ?? defaultAdeptus(view), mods);
  const baseInput: CombatAllyInput = {
    charId: u.charId,
    tier: u.tier,
    zone: slot?.zone ?? 'on',
    element: inputs[idx].element,
  };
  const base = buildTeam([baseInput], null, {});
  const line = (st: (typeof team.stats)[number], inp: CombatAllyInput, m: typeof team.mods, withBonds: boolean): StatLine => {
    let amp = inp.dmgBonus ?? 0;
    if (withBonds) {
      if (m.natlan >= 0 && getChar(u.charId).bonds.includes('natlan')) amp += BOND_VALUES.natlan.dmg[m.natlan];
      amp += m.enemyDmgTaken ?? 0;
    }
    return {
      hp: Math.round(st.maxHp),
      atk: Math.round(st.atk),
      def: Math.round(st.def),
      critRate: st.critRate,
      critDmg: st.critDmg,
      em: Math.round(st.em),
      amp,
    };
  };
  return {
    base: line(base.stats[0], baseInput, base.mods, false),
    now: line(team.stats[idx], inputs[idx], team.mods, true),
  };
}

/** Hay más personajes en la banca de los que caben: no se puede combatir. */
export const benchOverflow = (s: GameState) => Math.max(0, s.bench.length - BENCH_SIZE);

export function isMadness(s: GameState, node: number = s.node): boolean {
  return (s.madness ?? []).includes(node);
}

function defaultAdeptus(s: GameState): string | null {
  const members = fieldCharIds(s).filter((id) => getChar(id).bonds.includes('adeptus'));
  return members[0] ?? null;
}

/** Aplica el resultado del combate: daño, Mora, XP, recompensas y avance al siguiente nodo. */
export function resolveNode(state: GameState, result: CombatResult): GameState {
  const s = clone(state);
  const info = nodeInfo(s.node);
  // Los nodos de Recompensa no se pueden perder.
  const extra: string[] = [];
  let won = result.won || info.type === 'recompensa';
  // Luna Carmesí: la próxima derrota no cuenta.
  if (!won && s.blessing.carmesi) {
    won = true;
    s.blessing.carmesi = false;
    extra.push(tx('Luna Carmesí: la derrota no cuenta'));
  }
  // Ofrendas de Kuutar: si ganas, los que participaron ganan +5% para siempre.
  if (s.blessing.kuutar) {
    s.blessing.kuutar = false;
    if (won) {
      for (const f of s.field) s.unitBonus[f.uid] = Math.round(((s.unitBonus[f.uid] ?? 0) + 0.05) * 1000) / 1000;
      extra.push(tx('Ofrendas de Kuutar: los participantes ganan +5% de ataque, defensa y vida para siempre'));
    }
  }
  s.blessing.animal = false;
  // Columbina: si participó, sus bendiciones pueden aparecer en la tienda.
  s.blessing.columbinaTier = Math.max(0, ...s.field.filter((f) => s.units[f.uid].charId === 'columbina').map((f) => s.units[f.uid].tier));

  let damage = 0;
  if (!won) {
    const remainingTens = Math.floor((1 - result.completion) * 10 + 1e-9);
    damage = remainingTens * DAMAGE_PER_10_PERCENT + (info.type === 'jefe' ? BOSS_LOSS_PENALTY : LOSS_PENALTY)[info.plane];
  }
  s.hp = Math.max(0, s.hp - damage);
  if (s.hp > 0 && hasBlessing(s, 'lunaescarcha')) {
    const before = s.hp;
    s.hp = Math.min(s.maxHp, s.hp + 5);
    if (s.hp > before) extra.push(tx('Principios Lunaescarcha: +{0} de vida', s.hp - before));
  }
  if (s.hp > 0 && hasLey(s, 'chuychu')) {
    const before = s.hp;
    s.hp = Math.min(s.maxHp, s.hp + 2);
    if (s.hp > before) extra.push(tx('Chuychu: +{0} de vida', s.hp - before));
  }
  if (s.hp > 0 && hasLey(s, 'pacto') && info.type === 'jefe') {
    const before = s.hp;
    s.hp = Math.min(s.maxHp, s.hp + 40);
    extra.push(tx('Pacto de Sangre: +{0} de vida tras el jefe', s.hp - before));
  }
  if (info.type === 'recompensa') {
    s.hammers += HAMMERS_PER_REWARD_NODE;
    extra.push(tx('Obtienes {0} Martillos de Herrero', HAMMERS_PER_REWARD_NODE));
    extra.push(tx('Objeto: {0}', ITEM_BY_ID[giveRandomItem(s)].name));
  }

  if (won) {
    s.winStreak++;
    s.lossStreak = 0;
    forEachActive(s, (p) => p.wins++);
  } else {
    s.lossStreak++;
    s.winStreak = 0;
    forEachActive(s, (p) => (p.wins = 0));
  }

  const breakdown: { label: string; amount: number }[] = [];
  const interest = interestFor(s);
  if (interest) breakdown.push({ label: tx('Interés'), amount: interest });
  breakdown.push({ label: tx('Combate completado'), amount: MORA_PER_NODE });
  if (won) breakdown.push({ label: tx('Victoria'), amount: MORA_WIN });
  const ws = WIN_STREAK_BONUS(s.winStreak);
  if (ws) breakdown.push({ label: tx('Racha de {0} victorias', s.winStreak), amount: ws });
  const ls = LOSS_STREAK_BONUS(s.lossStreak);
  if (ls) breakdown.push({ label: tx('Racha de {0} derrotas', s.lossStreak), amount: ls });

  if (won && info.type === 'elite') {
    withRng(s, (rng) => {
      const roll = rng.int(4);
      if (roll === 3) {
        extra.push(tx('Recompensa de Élite: {0}', ITEM_BY_ID[giveRandomItem(s)].name));
      } else if (roll === 0) {
        breakdown.push({ label: tx('Recompensa de Élite'), amount: 10 });
      } else if (roll === 1) {
        s.freeRefreshes = Math.min(MAX_FREE_REFRESHES, s.freeRefreshes + 5);
        extra.push(tx('Recompensa de Élite: 5 refrescadas gratis'));
      } else {
        addXp(s, 8);
        extra.push(tx('Recompensa de Élite: 8 de experiencia'));
      }
    });
  }
  if (won && info.type === 'recompensa') {
    const rarities = REWARD_RARITIES[info.plane];
    const id = withRng(s, (rng) => pickFromPool(s, rng, rng.pick(rarities)));
    if (id) {
      s.pool[id]--;
      addUnit(s, id);
      purgeUniqueFromShop(s);
      extra.push(tx('Recompensa: {0} ({1}★)', getChar(id).name, getChar(id).rarity));
      extra.push(...mergeAll(s));
    }
  }

  // Dado Clarividente de Yelan.
  const rw = result.rewards;
  if (rw) {
    if (rw.mora) breakdown.push({ label: tx('Dado de Yelan'), amount: rw.mora });
    if (rw.refreshes) {
      s.freeRefreshes = Math.min(MAX_FREE_REFRESHES, s.freeRefreshes + rw.refreshes);
      extra.push(tx('Dado de Yelan: {0} refrescadas gratis', rw.refreshes));
    }
    for (const id of rw.units) {
      if (s.pool[id] > 0) {
        s.pool[id]--;
        addUnit(s, id);
        extra.push(tx('Dado de Yelan: {0}', getChar(id).name));
        extra.push(...mergeAll(s));
      }
    }
  }

  extra.push(...afterCombatBonds(s, won));
  // Taller de Krumkake: cada victoria adelanta la construcción de Ineffa.
  if (won && (s.run.krumkakeLeft ?? -1) > 0) {
    s.run.krumkakeLeft!--;
    extra.push(...tickKrumkake(s));
  }
  // Iudex: la vida extra de Neuvillette es permanente.
  const neuv = result.allyInfo.find((a) => a.charId === 'neuvillette');
  if (neuv?.kills && bondLevel(currentBonds(s), 'iudex') >= 0 && s.iudex < BOND_VALUES.iudex.max) {
    s.iudex = Math.min(BOND_VALUES.iudex.max, Math.round((s.iudex + neuv.kills * BOND_VALUES.iudex.hpPerKill) * 1000) / 1000);
    extra.push(tx('Iudex: Neuvillette llega a +{0}% de vida', Math.round(s.iudex * 100)));
  }

  const moraGained = breakdown.reduce((sum, b) => sum + b.amount, 0);
  s.mora += moraGained;
  addXp(s, XP_PER_NODE);
  extra.push(...checkGuild(s));

  const outcome: NodeOutcome = {
    won,
    completion: result.completion,
    damageTaken: damage,
    moraGained,
    moraBreakdown: breakdown,
    extra,
  };
  s.lastOutcome = outcome;
  s.log.push(
    tx(
      'Nodo {0}: {1} ({2}%). {3}+{4} Mora.',
      info.label,
      won ? tx('victoria') : tx('derrota'),
      Math.round(result.completion * 100),
      damage ? tx('−{0} de vida. ', damage) : '',
      moraGained,
    ),
  );

  if (s.hp <= 0 && hasLey(s, 'segunda') && !s.run.segundaUsed) {
    s.run.segundaUsed = true;
    s.hp = 40;
    addXp(s, 40);
    extra.push(tx('Segunda Oportunidad: recuperas 40 de vida y ganas 40 de experiencia.'));
    s.log.push(tx('Segunda Oportunidad: recuperas 40 de vida y ganas 40 de experiencia.'));
  }
  if (s.hp <= 0) {
    s.phase = 'gameover';
    return s;
  }
  if (s.node >= 17) {
    s.phase = 'victory';
    return s;
  }
  s.phase = 'result';
  return s;
}

/** Pasa al siguiente nodo: Mora de Liyue y tienda nueva (si no está bloqueada). */
export function nextNode(state: GameState): GameState {
  const s = clone(state);
  // Contadores del nodo que termina.
  forEachActive(s, (p) => {
    p.noMoraNodes = s.run.spentThisNode ? 0 : p.noMoraNodes + 1;
    p.noRefreshNodes = s.run.refreshedWithMoraThisNode ? 0 : p.noRefreshNodes + 1;
  });
  if (s.run.riqueza >= 0 && !s.run.spentThisNode) {
    s.run.riqueza++;
    if (s.run.riqueza >= 5) {
      s.run.riqueza = -1;
      s.mora += 20;
      s.log.push(tx('Líneas Ley de Riqueza: 5 nodos sin usar Mora, +20 Mora.'));
    }
  }
  s.run.spentThisNode = false;
  s.run.refreshedWithMoraThisNode = false;
  s.blessing.boughtThisNode = false;
  s.potionUsed = {};
  s.run.refreshesThisNode = 0;

  s.node++;
  s.phase = 'shop';
  const liy = bondLevel(currentBonds(s), 'liyue');
  if (liy >= 0) {
    const m = BOND_VALUES.liyue.mora[liy] * (hasLey(s, 'contratos') ? 2 : 1);
    s.mora += m;
    s.log.push(tx('Liyue: +{0} Mora al iniciar el nodo.', m));
  }
  // Líneas Ley que actúan al iniciar cada nodo.
  if (hasLey(s, 'ingresos')) {
    s.mora += 2;
    s.log.push(tx('Ingresos: +2 Mora.'));
  }
  if (hasLey(s, 'banco')) {
    addXp(s, 4);
    s.log.push(tx('Banco del Norte: +4 de experiencia.'));
  }
  if (hasLey(s, 'erudicion') && s.node % 6 === 0) {
    addXp(s, 8);
    s.log.push(tx('Erudición: +8 de experiencia al iniciar el Plano.'));
  }
  if (s.run.alquimiaLeft > 0) {
    s.run.alquimiaLeft--;
    if (s.run.alquimiaLeft === 0) {
      s.run.alquimiaLeft = -1;
      s.log.push(tx('Alquimia++: {0}', grantUnit(s, 'albedo')));
    }
  }
  if (s.run.dice) rollDice(s);
  nodeLeyEffects(s);
  // Autoridad Tri-Lunar: un aliado al azar recibe +25% en este nodo.
  if (s.field.some((f) => s.units[f.uid].charId === 'columbina')) {
    const uid = withRng(s, (rng) => rng.pick(s.field).uid);
    s.triLunar = { uid, node: s.node };
    s.log.push(tx('Autoridad Tri-Lunar: {0} gana +25% de ataque, vida y defensa en este nodo.', getChar(s.units[uid].charId).name));
  }
  // Con la tienda bloqueada se mantienen los personajes y la bendición.
  if (s.shopLocked) s.shopLocked = false;
  else {
    s.blessing.offer = [];
    rollShop(s);
    rollBlessing(s);
  }
  checkGuild(s);
  // Aranyaka: al iniciar cada Plano, la tienda se llena de personajes de Sumeru.
  if (hasLey(s, 'aranyaka') && s.node % 6 === 0) aranyakaShop(s);
  // Disturbación de Líneas Ley al iniciar 1-3, 2-2 y 3-2.
  if (LEY_NODES.includes(s.node)) {
    s.run.leyRefreshes = 0;
    s.leyOffer = rollLeyOffer(s);
    if (s.leyOffer.length) s.phase = 'ley';
  }
  offerPendingLey(s);
  return s;
}

/** La tienda entera con personajes de Sumeru (Aranyaka). */
function aranyakaShop(s: GameState) {
  for (const id of s.shop) if (id) s.pool[id]++;
  // La rareza de cada espacio sale con las probabilidades de tu nivel, como en la tienda normal.
  const options = CHARACTERS.filter((c) => c.bonds.includes('sumeru') && !c.obtain && !uniqueOwned(s, c.id));
  s.shop = withRng(s, (rng) =>
    s.shop.map(() => {
      for (let r = rollRarity(s, rng); r >= 1; r--) {
        const avail = options.filter((c) => c.rarity === r && (s.pool[c.id] ?? 0) > 0);
        if (!avail.length) continue;
        const id = rng.pick(avail).id;
        s.pool[id]--;
        return id;
      }
      return null;
    }),
  );
  s.shopTier = s.shop.map(() => 1);
  s.log.push(tx('Aranyaka: la tienda se llena de personajes de Sumeru.'));
}

/** Visión / Visión+: muestra una elección extra de Líneas Ley si no hay otra abierta. */
function offerPendingLey(s: GameState) {
  if (s.phase !== 'shop' || !s.run.pendingLey?.length) return;
  const rarity = s.run.pendingLey.shift()!;
  const plane = Math.floor(s.node / 6) + 1;
  const options = LEY_LINES.filter((l) => l.rarity === rarity && !s.leyLines.includes(l.id) && (!l.planes || l.planes.includes(plane)));
  const offer = withRng(s, (rng) => {
    const out: { id: string; rarity: LeyRarity; free: boolean }[] = [];
    while (out.length < 3 && options.length) {
      const p = options.splice(rng.int(options.length), 1)[0];
      out.push({ id: p.id, rarity: p.rarity, free: true });
    }
    return out;
  });
  if (!offer.length) return;
  s.run.leyRefreshes = 0;
  s.leyOffer = offer;
  s.phase = 'ley';
  s.log.push(tx('Visión: eliges entre 3 Líneas Ley {0}.', rarity === 'raro' ? tx('Raras') : tx('Legendarias')));
}

/** Irminsul: refresca la oferta de Líneas Ley (hasta 3 veces por oferta). */
export function refreshLey(state: GameState): Result {
  if (state.phase !== 'ley' || !state.leyOffer) return fail(tx('No hay Líneas Ley para refrescar.'));
  if (!hasLey(state, 'irminsul')) return fail(tx('Necesitas Irminsul para refrescar las Líneas Ley.'));
  if ((state.run.leyRefreshes ?? 0) >= 3) return fail(tx('Ya refrescaste esta oferta 3 veces.'));
  const s = clone(state);
  const free = s.leyOffer!.every((o) => o.free);
  s.run.leyRefreshes = (s.run.leyRefreshes ?? 0) + 1;
  s.leyOffer = rollLeyOffer(s).map((o) => (free ? { ...o, free } : o));
  return ok(s);
}

// ---------- Lazos con progreso (Sumeru, Yokai, Rescate a Kusanali) ----------

export const SUMERU_GRADES = [
  '2 Mora',
  '2 refrescadas gratis',
  '4 Mora',
  '3 personajes de 2★ o menos',
  '6 Mora',
  '5 refrescadas gratis',
  'Nilou',
  '10 Mora',
  '12 Mora y 6 refrescadas gratis',
  'Diploma de Egreso',
];
export const sumeruGradeReward = (grade: number) => SUMERU_GRADES[grade - 1];

/** Miembros Yokai en el campo (uid). */
export function yokaiOnField(s: GameState): number[] {
  return s.field.filter((f) => getChar(s.units[f.uid].charId).bonds.includes('yokai') || s.equipment[f.uid] === 'yokai').map((f) => f.uid);
}

/** Elegido Yokai efectivo: el elegido si está en el campo, si no el primero. */
export function yokaiChosen(s: GameState): number | null {
  const on = yokaiOnField(s);
  if (s.yokai.choice !== null && on.includes(s.yokai.choice)) return s.yokai.choice;
  return on[0] ?? null;
}

export function setYokaiChoice(state: GameState, uid: number): Result {
  if (!yokaiOnField(state).includes(uid)) return fail(tx('Ese personaje no es Yokai o no está en el campo.'));
  const plane = Math.floor(state.node / 6);
  const current = state.yokai.choice;
  const isChange = current !== null && current !== uid && !!state.units[current];
  if (isChange && state.yokai.changedPlane === plane) return fail(tx('Ya cambiaste al elegido Yokai en este Plano.'));
  const s = clone(state);
  s.yokai.choice = uid;
  if (isChange) s.yokai.changedPlane = plane;
  s.log.push(
    tx(
      'Yokai: {0} es el elegido{1}.',
      getChar(s.units[uid].charId).name,
      s.yokai.bonus ? tx(' y recibe el bono acumulado (+{0}%)', Math.round(s.yokai.bonus * 100)) : '',
    ),
  );
  return ok(s);
}

function afterCombatBonds(s: GameState, won: boolean): string[] {
  const out: string[] = [];
  const bonds = currentBonds(s);
  // Sumeru: puntos de Calificación y grados.
  const sum = bondLevel(bonds, 'sumeru');
  if (sum >= 0 && s.sumeru.grade < 10) {
    const pts = BOND_VALUES.sumeru.points[sum] * (won ? 2 : 1) + (hasLey(s, 'estudio') ? 2 : 0);
    s.sumeru.points += pts;
    out.push(tx('Sumeru: +{0} puntos de Calificación', pts));
    while (s.sumeru.points >= 10 && s.sumeru.grade < 10) {
      s.sumeru.points -= 10;
      s.sumeru.grade++;
      out.push(tx('Sumeru: ¡grado {0}! {1}', s.sumeru.grade, sumeruGrade(s, s.sumeru.grade)));
    }
    if (s.sumeru.grade >= 10) s.sumeru.points = 0;
  }
  // Yokai: el elegido gana ataque y vida permanentes.
  const yok = bondLevel(bonds, 'yokai');
  const chosen = yokaiChosen(s);
  if (yok >= 0 && chosen !== null) {
    if (s.yokai.choice === null) s.yokai.choice = chosen;
    const before = s.yokai.bonus;
    // Máscara Kitsune: +2% más por combate y tope de 50%.
    const kit = hasLey(s, 'kitsune');
    const next = Math.min(kit ? 0.5 : BOND_VALUES.yokai.max, before + BOND_VALUES.yokai.perCombat[yok] + (kit ? 0.02 : 0));
    if (next > before) {
      s.yokai.bonus = Math.round(next * 1000) / 1000;
      out.push(tx('Yokai: {0} llega a +{1}% de ataque y vida', getChar(s.units[chosen].charId).name, Math.round(next * 100)));
    }
  }
  out.push(...finalStageBonds(s, won, bonds));
  // Arconte en Crecimiento: Mavuika sube una estrella cada 3 combates.
  for (const f of s.field) {
    const u = s.units[f.uid];
    if (u.charId !== 'mavuika') continue;
    u.stars ??= 3;
    u.growth = (u.growth ?? 0) + 1;
    if (u.growth >= BOND_VALUES.crecimiento.combatsPerStar) {
      u.growth = 0;
      u.stars = Math.min(5, u.stars + 1) as Rarity;
      if (u.stars >= 5) {
        u.charId = 'mavuika5';
        delete u.stars;
        delete u.growth;
        if (!s.unlocked.includes('mavuika5')) s.unlocked.push('mavuika5');
        s.pool.mavuika = 0;
        s.pool.mavuika5 = Math.max(0, (s.pool.mavuika5 ?? 0) - 1);
        out.push(tx('¡Mavuika llega a 5★! Gana el lazo Arconte y sus copias ya salen en la tienda.'));
        if (hasLey(s, 'oda')) {
          s.commissions.push('premium');
          s.mora += 10;
          out.push(tx('Oda Incandescente de la Resurrección: Comisión de Copia Premium y 10 Mora.'));
        }
      } else out.push(tx('Arconte en Crecimiento: Mavuika sube a {0}★', u.stars));
    }
  }
  // Cámara de los Secretos: 12 combates de Jahoda traen a Nefer.
  if (hasLey(s, 'camara') && (s.run.camaraFights ?? -1) >= 0 && fieldCharIds(s).includes('jahoda')) {
    s.run.camaraFights!++;
    if (s.run.camaraFights! >= 12) {
      s.run.camaraFights = -1;
      out.push(tx('Cámara de los Secretos: {0}', grantUnit(s, 'nefer')));
    } else out.push(tx('Cámara de los Secretos: Jahoda {0}/12 combates', s.run.camaraFights));
  }
  // Rescate a Kusanali: los tres juntos en 2 combates traen a Nahida.
  const ids = fieldCharIds(s);
  if (!s.rescate.given && ['cyno', 'alhaitham', 'nilou'].every((id) => ids.includes(id))) {
    s.rescate.combats++;
    if (s.rescate.combats >= BOND_VALUES.rescate.combatsForNahida) {
      s.rescate.given = true;
      out.push(tx('Rescate a Kusanali: {0}', grantUnit(s, 'nahida', 2)));
    } else out.push(tx('Rescate a Kusanali: {0}/{1} combates juntos', s.rescate.combats, BOND_VALUES.rescate.combatsForNahida));
  }
  return out;
}

// ---------- Lazos de la etapa final ----------

export const TRAININGS: Record<string, string> = {
  dureza: 'Dureza (+5% defensa)',
  fragilidad: 'Fragilidad (+5% probabilidad de crítico)',
  destreza: 'Destreza (+10% daño crítico)',
  fuerza: 'Fuerza (+10% ataque)',
};
export const SUBJECTS: Record<string, string> = {
  te: 'Hora del Té (2 de vida)',
  calculos: 'Cálculos (2 Mora)',
  procrastinacion: 'Procrastinación (2 refrescadas gratis)',
  mejoramiento: 'Mejoramiento (+5% crítico y daño crítico de Sandrone)',
};
export const POTION_NAME: Record<string, string> = {
  velocidad: 'Poción de Velocidad (+20% vel. de ataque)',
  ataque: 'Poción de Ataque (+20% ataque)',
  defensa: 'Poción de Defensa (+10% defensa)',
  vida: 'Poción de Vida (al bajar a 50%, recupera 30%)',
  duplicadora: 'Poción Duplicadora (copia de un Caballero de Favonius)',
  prohibida: 'Poción Prohibida (Gran Espíritu del Viento)',
};
const BASIC_POTIONS = ['velocidad', 'ataque', 'defensa', 'vida'];

const addUnitStat = (s: GameState, uid: number, key: 'atk' | 'def' | 'cr' | 'cd', v: number) => {
  const cur = (s.unitStats[uid] ??= {});
  cur[key] = Math.round(((cur[key] ?? 0) + v) * 1000) / 1000;
};

/** Estudiante de Skirk efectivo: el elegido si está en el campo, si no el primer otro aliado. */
export function profesoraStudent(s: GameState): number | null {
  const skirk = s.field.find((f) => s.units[f.uid].charId === 'skirk');
  if (!skirk) return null;
  const others = s.field.filter((f) => f.uid !== skirk.uid).map((f) => f.uid);
  if (s.profesora.student !== null && others.includes(s.profesora.student)) return s.profesora.student;
  return others[0] ?? null;
}

function finalStageBonds(s: GameState, won: boolean, bonds: ReturnType<typeof currentBonds>): string[] {
  const out: string[] = [];
  const onField = (id: string) => s.field.find((f) => s.units[f.uid].charId === id);
  // Mascarada: con Fontaine 3+ activo, 5 victorias seguidas traen a Furina (Tier 2).
  if (!s.furina.given) {
    if (won && bondLevel(bonds, 'fontaine') >= 1) {
      s.furina.streak++;
      if (s.furina.streak >= BOND_VALUES.mascarada.furinaWins) {
        s.furina.given = true;
        out.push(tx('¡Fontaine! {0}', grantUnit(s, 'furina', 2)));
      } else out.push(tx('Fontaine: {0}/{1} victorias seguidas para Furina', s.furina.streak, BOND_VALUES.mascarada.furinaWins));
    } else s.furina.streak = 0;
  }
  // Mellizos Mágicos: Arlecchino llega tras un combate y se va si se rompe el lazo.
  const arle = Object.values(s.units).find((u) => u.charId === 'arlecchino');
  if (arle && bondLevel(bonds, 'mellizos') < 0) {
    s.field = s.field.filter((f) => f.uid !== arle.uid);
    s.bench = s.bench.filter((u) => u !== arle.uid);
    delete s.units[arle.uid];
    out.push(tx('Mellizos Mágicos: el lazo se rompió y Arlecchino se va'));
  } else if (!arle && !s.arlecchinoGiven && bondLevel(bonds, 'mellizos') >= 0) {
    s.arlecchinoGiven = true;
    const uid = addUnit(s, 'arlecchino', 1);
    // Ocupa un espacio Off-Field si hay sitio; si no, espera en la banca.
    if (uid !== undefined && fieldUsed(s) < fieldCapacity(s)) {
      s.bench = s.bench.filter((u) => u !== uid);
      s.field.push({ uid, zone: 'off' });
    }
    out.push(tx('Mellizos Mágicos: ¡llega Arlecchino!'));
  }
  // Profesora: cada 2 combates juntos, Skirk y su estudiante ganan el entrenamiento.
  const skirk = onField('skirk');
  const student = profesoraStudent(s);
  if (skirk && student !== null) {
    s.profesora.progress++;
    const needed = BOND_VALUES.profesora.combats - (hasLey(s, 'estrellas') ? 1 : 0);
    if (s.profesora.progress >= needed) {
      s.profesora.progress = 0;
      s.profesora.completed++;
      const v = BOND_VALUES.profesora.gains[s.profesora.training];
      const key = (
        {
          dureza: 'def',
          fragilidad: 'cr',
          destreza: 'cd',
          fuerza: 'atk',
        } as const
      )[s.profesora.training as 'fuerza'];
      for (const uid of [skirk.uid, student]) addUnitStat(s, uid, key, v);
      out.push(tx('Profesora: entrenamiento completado, {0} para Skirk y {1}', TRAININGS[s.profesora.training], getChar(s.units[student].charId).name));
    } else out.push(tx('Profesora: entrenamiento {0}/{1}', s.profesora.progress, needed));
  }
  // Mecánica: Fagio completa su asignatura (×2 en Tier 2, ×3 en Tier 3).
  const sand = onField('sandrone');
  if (sand) {
    const m = BOND_VALUES.mecanica.mult[s.units[sand.uid].tier - 1];
    if (s.mecanica === 'te') s.hp = Math.min(s.maxHp, s.hp + 2 * m);
    if (s.mecanica === 'calculos') s.mora += 2 * m;
    if (s.mecanica === 'procrastinacion') s.freeRefreshes += 2 * m;
    if (s.mecanica === 'mejoramiento') {
      addUnitStat(s, sand.uid, 'cr', 0.05 * m);
      addUnitStat(s, sand.uid, 'cd', 0.05 * m);
    }
    out.push(`Fagio: ${SUBJECTS[s.mecanica]}${m > 1 ? ` ×${m}` : ''}`);
  }
  // Pociones de Sucrose: 1 (Favonius 2) o 2 (Favonius 4); con 4 pueden ser especiales.
  const fav = bondLevel(bonds, 'favonius');
  if (fav >= 0) {
    const made: string[] = [];
    for (let i = 0; i < BOND_VALUES.pociones.perCombat[fav]; i++) {
      const p = withRng(s, (rng) =>
        fav >= 1 && rng.next() < BOND_VALUES.pociones.specialChance ? rng.pick(['duplicadora', 'prohibida']) : rng.pick(BASIC_POTIONS),
      );
      s.potions.push(p);
      made.push(POTION_NAME[p].split(' (')[0]);
    }
    out.push(tx('Sucrose crea: {0}', made.join(', ')));
  }
  return out;
}

/** Elemento actual de una unidad (el Viajero toma el de su región). */
export function unitElement(s: GameState, uid: number) {
  const u = s.units[uid];
  if (u?.charId === 'viajero') return BOND_VALUES.viajero.regions[s.viajeroRegion] as ReturnType<typeof getChar>['element'];
  return u ? getChar(u.charId).element : undefined;
}

export function setViajeroRegion(state: GameState, region: string): Result {
  if (!BOND_VALUES.viajero.regions[region]) return fail(tx('Región inválida.'));
  const s = clone(state);
  s.viajeroRegion = region;
  return ok(s);
}

export function setFurinaMode(state: GameState, mode: 'pneuma' | 'ousia'): Result {
  const s = clone(state);
  s.furina.mode = mode;
  return ok(s);
}

export function setMecanica(state: GameState, subject: string): Result {
  if (!SUBJECTS[subject]) return fail(tx('Asignatura inválida.'));
  const s = clone(state);
  s.mecanica = subject;
  return ok(s);
}

/** El estudiante y el entrenamiento solo se cambian al empezar o después de completar un entrenamiento. */
export const profesoraCanChange = (s: GameState) =>
  s.profesora.progress === 0 && (s.profesora.completed > s.profesora.changedAt || s.profesora.completed === 0);

export function setProfesora(state: GameState, student: number | null, training: string): Result {
  if (!TRAININGS[training]) return fail(tx('Entrenamiento inválido.'));
  if (!profesoraCanChange(state) && (training !== state.profesora.training || student !== profesoraStudent(state)))
    return fail(tx('Solo puedes cambiar el entrenamiento después de completar uno.'));
  const s = clone(state);
  const changed = training !== s.profesora.training || student !== s.profesora.student;
  s.profesora.student = student;
  s.profesora.training = training;
  if (changed && s.profesora.completed > 0) s.profesora.changedAt = s.profesora.completed;
  return ok(s);
}

/** Arrastra una poción a un personaje: la toma en el siguiente combate (una por personaje y nodo). */
export function usePotion(state: GameState, potionIndex: number, uid: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo en la fase de tienda.'));
  const potion = state.potions[potionIndex];
  const unit = state.units[uid];
  if (!potion || !unit) return fail(tx('No se puede usar.'));
  if (state.potionUsed[uid]) return fail(tx('{0} ya tomó una poción en este nodo.', getChar(unit.charId).name));
  const s = clone(state);
  if (potion === 'duplicadora') {
    const bonds = [...getChar(unit.charId).bonds, ...unitExtraBonds(s, uid)];
    if (!bonds.includes('favonius')) return fail(tx('La Poción Duplicadora solo sirve en Caballeros de Favonius.'));
    const plane = Math.floor(s.node / 6);
    if (getChar(unit.charId).rarity === 5) {
      if (s.run.premium5Planes.includes(-1 - plane)) return fail(tx('Ya obtuviste una copia de 5★ gratis en este Plano.'));
      s.run.premium5Planes.push(-1 - plane);
    }
    s.potions.splice(potionIndex, 1);
    s.log.push(tx('Poción Duplicadora: {0}', grantUnit(s, unit.charId)));
    return ok(s);
  }
  s.potions.splice(potionIndex, 1);
  s.potionUsed[uid] = potion;
  s.log.push(tx('{0} tomará la {1} en el próximo combate.', getChar(unit.charId).name, POTION_NAME[potion].split(' (')[0]));
  return ok(s);
}

function sumeruGrade(s: GameState, grade: number): string {
  switch (grade) {
    case 1:
      s.mora += 2;
      return '+2 Mora';
    case 2:
      s.freeRefreshes += 2;
      return tx('+{0} refrescadas gratis', 2);
    case 3:
      s.mora += 4;
      return '+4 Mora';
    case 4: {
      const got: string[] = [];
      for (let i = 0; i < 3; i++)
        got.push(
          grantUnit(
            s,
            withRng(s, (rng) => randomOfRarity(s, rng, rng.int(2) ? 2 : 1)),
          ),
        );
      return got.join(' ');
    }
    case 5:
      s.mora += 6;
      return '+6 Mora';
    case 6:
      s.freeRefreshes += 5;
      return tx('+{0} refrescadas gratis', 5);
    case 7:
      return grantUnit(s, 'nilou');
    case 8:
      s.mora += 10;
      return '+10 Mora';
    case 9:
      s.mora += 12;
      s.freeRefreshes += 6;
      return tx('+12 Mora y 6 refrescadas gratis');
    case 10:
      s.diplomas++;
      return tx('Recibes un Diploma de Egreso.');
  }
  return '';
}

export function useDiploma(state: GameState, uid: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo en la fase de tienda.'));
  if (state.diplomas <= 0) return fail(tx('No tienes Diplomas de Egreso.'));
  const u = state.units[uid];
  if (!u) return fail(tx('Esa unidad no existe.'));
  const bonds = [...getChar(u.charId).bonds, ...unitExtraBonds(state, uid)];
  if (!bonds.includes('sumeru')) return fail(tx('El Diploma solo sirve para personajes de Sumeru.'));
  if (u.tier >= 3) return fail(tx('Ya está en Tier 3.'));
  const s = clone(state);
  s.diplomas--;
  s.units[uid].tier = 3;
  s.log.push(tx('Diploma de Egreso: {0} sube a Tier 3.', getChar(u.charId).name));
  checkGuild(s);
  return ok(s);
}

// ---------- Interés ----------

export function interestFor(s: GameState): number {
  if (hasLey(s, 'banco')) return 0;
  const cap = 3 + (hasLey(s, 'ganancias') ? 9 : 0);
  return Math.min(cap, Math.floor(s.mora / 10));
}

// ---------- Recompensas de personajes ----------

/** Da un personaje (sacándolo del pool). Si la banca está llena, da su valor en Mora. */
function grantUnit(s: GameState, charId: string, tier: Tier = 1): string {
  const c = getChar(charId);
  const copies = COPIES_TO_MERGE(c.rarity) ** (tier - 1);
  // Si la banca se llena de más, no se puede combatir hasta vender o combinar.
  s.pool[charId] = Math.max(0, (s.pool[charId] ?? 0) - copies);
  addUnit(s, charId, tier);
  purgeUniqueFromShop(s);
  const merges = mergeAll(s);
  s.log.push(...merges);
  return tier > 1 ? tx('obtienes a {0} en Tier {1}.', c.name, tier) : tx('obtienes a {0}.', c.name);
}

function randomOfRarity(s: GameState, rng: Rng, rarity: Rarity): string {
  const allowed = charsOfRarity(rarity).filter((c) => !uniqueOwned(s, c.id));
  const withCopies = allowed.filter((c) => s.pool[c.id] > 0);
  return rng.pick(withCopies.length ? withCopies : allowed).id;
}

/** Mavuika 3★ es única: si ya la tienes (en cualquier forma), no se ofrece ni se vuelve a dar. */
export function uniqueOwned(s: GameState, charId: string): boolean {
  if (charId !== 'mavuika') return false;
  // Al llegar a 5★, Mavuika pasa a ser 5★ para siempre: la 3★ ya no vuelve.
  if (s.unlocked?.includes('mavuika5')) return true;
  return Object.values(s.units).some((u) => u.charId === 'mavuika' || u.charId === 'mavuika5');
}

/** Quita de la tienda una copia única que ya se obtuvo por otra vía (vuelve al pool al venderla). */
function purgeUniqueFromShop(s: GameState) {
  s.shop = s.shop.map((id) => (id && uniqueOwned(s, id) ? null : id));
}

function rollDice(s: GameState) {
  const [a, b] = withRng(s, (rng) => [rng.int(6) + 1, rng.int(6) + 1]);
  if (a === b) {
    s.run.dice = false;
    s.log.push(tx('Juego de Apuestas: ¡dobles ({0} y {1})! Los dados desaparecen y {2}', a, b, grantUnit(s, 'yelan')));
  } else s.log.push(tx('Juego de Apuestas: los dados Hydro dan {0} y {1}.', a, b));
}

// ---------- Líneas Ley ----------

function tickKrumkake(s: GameState): string[] {
  if ((s.run.krumkakeLeft ?? -1) > 0) return [tx('Taller de Krumkake: faltan {0} nodos para que Aino repare a Ineffa.', s.run.krumkakeLeft)];
  if (s.run.krumkakeLeft === 0) {
    s.run.krumkakeLeft = -1;
    const u = Object.values(s.units).find((x) => x.charId === 'ineffa' && x.locked);
    if (!u) return [];
    delete u.locked;
    const its = (s.unitItems[u.uid] ??= []);
    if (freeItemSlots(s, u.uid) > 0) its.push('cumulonimbo');
    else s.items.push('cumulonimbo');
    s.log.push(...mergeAll(s));
    return [tx('Taller de Krumkake: ¡Aino repara a Ineffa y la equipa con Cumulonimbo!')];
  }
  return [];
}

/** Líneas Ley que actúan al iniciar cada nodo (después de avanzar). */
function nodeLeyEffects(s: GameState) {
  for (const [key, rarity] of [
    ['visionLeft', 'raro'],
    ['vision2Left', 'legendario'],
  ] as const) {
    if ((s.run[key] ?? -1) > 0 && --s.run[key]! === 0) {
      s.run[key] = -1;
      (s.run.pendingLey ??= []).push(rarity);
    }
  }
  if (hasLey(s, 'talento') && s.bench.length >= 8) {
    addXp(s, 2);
    s.log.push(tx('Ampliación de Talento: +2 de experiencia.'));
  }
  if (hasLey(s, 'carassius') && s.node % 6 === 0) {
    s.run.carassius = (s.run.carassius ?? 0) + 1;
    s.log.push(tx('Carassius Auratus: Yoimiya gana +35% de vida, ataque y defensa (total +{0}%).', 35 * s.run.carassius));
  }
  // Tour de Nod Krai.
  const tn = s.run.tourNode;
  if (tn !== undefined && hasLey(s, 'tour')) {
    const give = (id: string) => s.log.push(tx('Tour de Nod Krai: {0}', grantUnit(s, id)));
    if (s.node === tn + 1) give('aino');
    if (s.node === 6) ['flins', 'lauma'].forEach(give);
    if (s.node === 12) ['ineffa', 'nefer'].forEach(give);
    if (s.node === 17) give('columbina');
  }
  checkNarciso(s);
  // Modo Fácil: al llegar al Plano 2 se quita un nodo de Locura que quede.
  if (hasLey(s, 'modofacil') && s.node === 6) {
    const left = s.madness.filter((n) => n >= s.node);
    if (left.length) {
      const drop = withRng(s, (rng) => rng.pick(left));
      s.madness = s.madness.filter((n) => n !== drop);
      s.log.push(tx('Modo Fácil: el nodo {0} ya no es de Locura.', nodeInfo(drop).label));
    }
  }
  if ((s.run.xavierLeft ?? -1) > 0 && --s.run.xavierLeft! === 0) {
    s.run.xavierLeft = 4;
    const pool = CHARACTERS.filter((c) => c.region === 'Fontaine' && c.rarity <= 2 && !c.obtain);
    s.log.push(
      tx(
        'Xavier: {0}',
        grantUnit(
          s,
          withRng(s, (rng) => rng.pick(pool).id),
        ),
      ),
    );
  }
  if ((s.run.carreraLeft ?? -1) > 0 && --s.run.carreraLeft! === 0) {
    s.run.carreraLeft = 4;
    s.log.push(tx('Carrera Armamentista: {0}', ITEM_BY_ID[giveRandomItem(s)].name));
  }
  if (hasLey(s, 'dori') && !s.run.doriDone && s.node >= 12) {
    s.run.doriDone = true;
    s.items.push(...BASIC_ITEMS.map((b) => b.id));
    s.log.push(tx('Contrato con Dori: recibes todos los objetos básicos.'));
  }
  if ((s.run.krumkakeLeft ?? -1) > 0) {
    s.run.krumkakeLeft!--;
    s.log.push(...tickKrumkake(s));
  }
  if ((s.run.algoritmoLeft ?? -1) > 0 && --s.run.algoritmoLeft! === 0) {
    s.run.algoritmoLeft = -1;
    s.hp = Math.min(s.maxHp, s.hp + 40);
    s.mora += 20;
    s.log.push(tx('Algoritmo de Existencia: {0} Recuperas 40 de vida y recibes 20 Mora.', grantUnit(s, 'columbina')));
  }
}

function rollLeyOffer(s: GameState): { id: string; rarity: LeyRarity }[] {
  const plane = Math.floor(s.node / 6) + 1;
  const allowed = (l: (typeof LEY_LINES)[number]) => !s.leyLines.includes(l.id) && (!l.planes || l.planes.includes(plane));
  // Irminsul: siempre una común, una rara y una legendaria.
  if (hasLey(s, 'irminsul'))
    return withRng(s, (rng) =>
      (['comun', 'raro', 'legendario'] as LeyRarity[]).flatMap((r) => {
        const opts = LEY_LINES.filter((l) => l.rarity === r && allowed(l));
        return opts.length ? [{ id: rng.pick(opts).id, rarity: r }] : [];
      }),
    );
  return withRng(s, (rng) => {
    // Una sola rareza por elección: las 3 opciones son de la misma rareza.
    let roll = rng.next() * 100;
    let rarity: LeyRarity = 'comun';
    for (const r of ['comun', 'raro', 'legendario'] as LeyRarity[]) {
      if (roll < LEY_ODDS[r]) {
        rarity = r;
        break;
      }
      roll -= LEY_ODDS[r];
    }
    const plane = Math.floor(s.node / 6) + 1;
    const options = LEY_LINES.filter((l) => l.rarity === rarity && !s.leyLines.includes(l.id) && (!l.planes || l.planes.includes(plane)));
    const out: { id: string; rarity: LeyRarity }[] = [];
    while (out.length < 3 && options.length) {
      const pick = options.splice(rng.int(options.length), 1)[0];
      out.push({ id: pick.id, rarity: pick.rarity });
    }
    return out;
  });
}

export function chooseLey(state: GameState, index: number): Result {
  if (state.phase !== 'ley' || !state.leyOffer) return fail(tx('No hay Líneas Ley para elegir.'));
  const opt = state.leyOffer[index];
  if (!opt) return fail(tx('Opción inválida.'));
  const s = clone(state);
  const def = LEY_BY_ID[opt.id];
  s.leyLines.push(def.id);
  s.leyOffer = null;
  s.phase = 'shop';
  if (!opt.free) s.enemyBuff = Math.round((s.enemyBuff + LEY_DIFFICULTY[def.rarity]) * 100) / 100;
  const msgs: string[] = [];
  const give = (id: string, tier: Tier = 1) => msgs.push(grantUnit(s, id, tier));
  const medal = (bond: string, charId: string) => {
    s.medals.push(bond);
    msgs.push(tx('Recibes una {0}.', MEDAL_NAME[bond]));
    give(charId);
  };
  switch (def.id) {
    case 'riqueza':
      s.run.riqueza = 0;
      break;
    case 'sabiduria':
      addXp(s, 16);
      break;
    case 'reinicio':
      s.freeRefreshes += 8;
      break;
    case 'reclutamiento':
      for (let i = 0; i < 4; i++) give(withRng(s, (rng) => randomOfRarity(s, rng, 2)));
      break;
    case 'revitalizacion':
      s.maxHp += 20;
      s.hp = Math.min(s.maxHp, s.hp + 20);
      break;
    case 'apuestas':
      s.hp = Math.max(1, s.hp - 30);
      s.run.dice = true;
      rollDice(s);
      break;
    case 'largoplazo':
      addXp(s, 0); // paga al instante si ya estás en nivel 5
      break;
    case 'medalla_mondstadt':
      medal('mondstadt', 'jean');
      break;
    case 'medalla_liyue':
      medal('liyue', 'xiangling');
      break;
    case 'medalla_errante':
      medal('errante', 'clorinde');
      break;
    case 'medalla_fontaine':
      medal('fontaine', 'navia');
      break;
    case 'medalla_sumeru':
      medal('sumeru', 'cyno');
      break;
    case 'medalla_gremio':
      medal('gremio', 'fischl');
      break;
    case 'medalla_favonius':
      medal('favonius', 'amber');
      break;
    case 'reclutamiento2':
      for (const r of [3, 2, 1] as Rarity[]) give(withRng(s, (rng) => randomOfRarity(s, rng, r)));
      break;
    case 'ingresos':
      s.mora += 4;
      break;
    case 'erudicion':
      addXp(s, 8);
      break;
    case 'waltz':
      give('fischl');
      break;
    case 'reclutamiento3':
      give(withRng(s, (rng) => randomOfRarity(s, rng, 4)));
      s.freeRefreshes += 3;
      break;
    case 'banco':
      s.mora += 15;
      break;
    case 'ganancias':
      s.mora += 30;
      break;
    case 'alquimia':
      s.run.alquimiaLeft = 5;
      break;
    case 'contratos':
      give('hutao');
      break;
    case 'draconicas':
      give('escoffier');
      break;
    case 'espirituales':
      give('shenhe');
      break;
    case 'promocion':
      give(
        withRng(s, (rng) => randomOfRarity(s, rng, 1)),
        3,
      );
      break;
    case 'forense':
      give('emilie');
      break;
    case 'sakoku':
      s.mora += 4;
      break;
    case 'vision':
      s.run.visionLeft = 5;
      break;
    case 'vision2':
      s.run.vision2Left = 5;
      break;
    case 'tablaalquimia':
      s.potions.push(...BASIC_POTIONS);
      s.mora += 8;
      msgs.push(tx('Recibes las 4 pociones comunes y 8 Mora.'));
      break;
    case 'aranyaka':
      aranyakaShop(s);
      break;
    case 'cuaderno':
      s.commissions.push('normal', 'normal');
      s.mora += 7;
      break;
    case 'seirai':
      s.mora += 6;
      break;
    case 'veterania': {
      const n = Math.min(8, Math.floor(s.mora / 4));
      s.mora -= n * 4;
      for (let i = 0; i < n; i++) give(withRng(s, (rng) => randomOfRarity(s, rng, 4)));
      s.commissions.push('premium');
      msgs.push(tx('Veteranía: {0} personajes de 4★ por {1} Mora y una Comisión de Copia Premium.', n, n * 4));
      break;
    }
    case 'samurai':
      give('kazuha');
      give('ayaka');
      break;
    case 'lockin':
      s.commissions.push('premium');
      s.freeRefreshes += 5;
      break;
    case 'oda':
      if (!uniqueOwned(s, 'mavuika')) give('mavuika');
      break;
    case 'cocina':
      give('xiangling');
      give('escoffier');
      break;
    case 'carassius':
      give('yoimiya');
      // El primer +35% se aplica al obtener la Línea Ley.
      s.run.carassius = 1;
      break;
    case 'tour':
      give('linnea');
      s.run.tourNode = s.node;
      break;
    case 'doblehogar':
      give('bennett');
      break;
    case 'xavier':
      s.run.xavierLeft = 4;
      break;
    case 'tratado': {
      const a = giveRandomItem(s);
      const b = giveRandomItem(s);
      msgs.push(tx('Recibes {0} y {1}.', ITEM_BY_ID[a].name, ITEM_BY_ID[b].name));
      break;
    }
    case 'camara':
      give('jahoda');
      s.run.camaraFights = 0;
      break;
    case 'dori':
      s.hp = Math.max(1, s.hp - 30);
      break;
    case 'set':
      msgs.push(tx('Recibes {0}.', ITEM_BY_ID[giveRandomItem(s)].name));
      break;
    case 'carrera':
      msgs.push(tx('Recibes {0}.', ITEM_BY_ID[giveRandomItem(s)].name));
      s.run.carreraLeft = 4;
      break;
    case 'medalla_inazuma':
      medal('inazuma', 'yoimiya');
      break;
    case 'medalla_natlan':
      medal('natlan', 'xilonen');
      break;
    case 'medalla_nodkrai':
      medal('nodkrai', 'aino');
      break;
    case 'refuerzos':
      s.run.refuerzos = true;
      s.freeRefreshes += 5;
      break;
    case 'krumkake': {
      give('aino');
      // Ineffa llega en Tier 2, bloqueada hasta que Aino la repare.
      const c = getChar('ineffa');
      s.pool.ineffa = Math.max(0, (s.pool.ineffa ?? 0) - COPIES_TO_MERGE(c.rarity));
      s.units[addUnit(s, 'ineffa', 2)].locked = true;
      msgs.push(tx('Ineffa llega en Tier 2, bloqueada hasta que Aino la repare.'));
      s.run.krumkakeLeft = 10;
      break;
    }
    case 'kitsune':
      give('sara');
      break;
    case 'estrellas':
      give('skirk');
      break;
    case 'algoritmo':
      give('sandrone');
      s.run.algoritmoLeft = 2;
      break;
  }
  s.log.push(
    tx(
      'Línea Ley elegida: {0}.{1}{2}',
      def.name,
      msgs.length ? ' ' + msgs.join(' ') : '',
      LEY_DIFFICULTY[def.rarity] && !opt.free
        ? tx(' Enemigos +{0}% (total +{1}%).', Math.round(LEY_DIFFICULTY[def.rarity] * 100), Math.round(s.enemyBuff * 100))
        : '',
    ),
  );
  checkNarciso(s);
  // Irminsul: al obtenerla, eliges otra Línea Ley.
  if (def.id === 'irminsul') {
    s.run.leyRefreshes = 0;
    s.leyOffer = rollLeyOffer(s);
    if (s.leyOffer.length) s.phase = 'ley';
  }
  offerPendingLey(s);
  checkGuild(s);
  return ok(s);
}

/** Orden Cruz Narciso: con 50 Mora de valor en campo y banca, llega Sandrone (una vez). */
function checkNarciso(s: GameState) {
  if (!hasLey(s, 'narciso') || s.run.narcisoDone) return;
  const value = [...s.field.map((f) => f.uid), ...s.bench].reduce((sum, uid) => sum + sellValue(s.units[uid]), 0);
  if (value < 50) return;
  s.run.narcisoDone = true;
  s.log.push(tx('Orden Cruz Narciso: {0}', grantUnit(s, 'sandrone')));
}

// ---------- Equipamiento ----------

export function equipMedal(state: GameState, uid: number, medalIndex: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes equipar en la fase de tienda.'));
  const unit = state.units[uid];
  const bond = state.medals[medalIndex];
  if (!unit || !bond) return fail(tx('No se puede equipar.'));
  if (state.equipment[uid]) return fail(tx('Ya tiene equipamiento. Usa un Martillo de Herrero para quitarlo.'));
  if (getChar(unit.charId).bonds.includes(bond)) return fail(tx('{0} ya pertenece a ese lazo.', getChar(unit.charId).name));
  if (freeItemSlots(state, uid) <= 0)
    return fail(tx('{0} ya lleva {1} objetos. Usa un Martillo de Herrero para quitarlos.', getChar(unit.charId).name, MAX_ITEMS_PER_UNIT));
  const s = clone(state);
  s.medals.splice(medalIndex, 1);
  s.equipment[uid] = bond;
  s.log.push(tx('{0} equipa la {1}.', getChar(unit.charId).name, MEDAL_NAME[bond]));
  checkGuild(s);
  return ok(s);
}

export function useHammer(state: GameState, uid: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes usar el martillo en la fase de tienda.'));
  if (state.hammers <= 0) return fail(tx('No tienes Martillos de Herrero.'));
  if (!state.equipment[uid] && !state.unitItems?.[uid]?.length) return fail(tx('Esa unidad no tiene equipamiento.'));
  const s = clone(state);
  if (s.equipment[uid]) s.medals.push(s.equipment[uid]);
  delete s.equipment[uid];
  returnItems(s, uid);
  s.hammers--;
  s.log.push(tx('Martillo de Herrero: {0} devuelve su equipamiento al inventario.', getChar(s.units[uid].charId).name));
  return ok(s);
}

// ---------- Objetos ----------

/** Da un objeto básico al azar y devuelve su id. */
function giveRandomItem(s: GameState): string {
  const id = withRng(s, (rng) => rng.pick(BASIC_ITEMS).id);
  s.items.push(id);
  return id;
}

/** Espacios de equipamiento libres: 3, menos los objetos y la medalla que ya lleva. */
export function freeItemSlots(s: GameState, uid: number): number {
  return MAX_ITEMS_PER_UNIT - (s.unitItems?.[uid]?.length ?? 0) - (s.equipment[uid] ? 1 : 0);
}

function returnItems(s: GameState, uid: number) {
  const its = s.unitItems?.[uid];
  if (its?.length) s.items.push(...its);
  delete s.unitItems?.[uid];
}

/** Equipa un objeto del inventario. Un básico sobre un personaje que ya lleva un básico se combina con él. */
export function equipItem(state: GameState, uid: number, itemIndex: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo puedes equipar en la fase de tienda.'));
  const unit = state.units[uid];
  const id = state.items[itemIndex];
  if (!unit || !id) return fail(tx('No se puede equipar.'));
  const s = clone(state);
  const its = (s.unitItems[uid] ??= []);
  const name = getChar(unit.charId).name;
  const basicIdx = isBasicItem(id) ? its.findIndex((x) => isBasicItem(x)) : -1;
  if (basicIdx >= 0) {
    const adv = combineItems(its[basicIdx], id)!;
    its[basicIdx] = adv;
    s.items.splice(itemIndex, 1);
    s.log.push(tx('{0} combina sus objetos en {1}.', name, ITEM_BY_ID[adv].name));
    return ok(s);
  }
  if (freeItemSlots(s, uid) <= 0) return fail(tx('{0} ya lleva {1} objetos. Usa un Martillo de Herrero para quitarlos.', name, MAX_ITEMS_PER_UNIT));
  its.push(id);
  s.items.splice(itemIndex, 1);
  s.log.push(tx('{0} equipa {1}.', name, ITEM_BY_ID[id].name));
  return ok(s);
}

/** Combina dos objetos básicos del inventario en uno avanzado. */
export function combineInventoryItems(state: GameState, i: number, j: number): Result {
  const a = state.items[i];
  const b = state.items[j];
  if (i === j || !a || !b || !isBasicItem(a) || !isBasicItem(b)) return fail(tx('Solo se pueden combinar dos objetos básicos.'));
  const s = clone(state);
  const adv = combineItems(a, b)!;
  s.items = s.items.filter((_, k) => k !== i && k !== j);
  s.items.push(adv);
  s.log.push(tx('Combinas {0} y {1} en {2}.', ITEM_BY_ID[a].name, ITEM_BY_ID[b].name, ITEM_BY_ID[adv].name));
  return ok(s);
}

// ---------- Misiones del Gremio ----------

export const guildLevel = (s: GameState) => bondLevel(currentBonds(s), 'gremio');

/** Bono de ataque y defensa del Gremio según las misiones completadas del escalón activo. */
export function guildStatBonus(s: GameState): { atk: number; def: number } | null {
  const lvl = guildLevel(s);
  if (lvl < 0) return null;
  const done = GUILD_MISSIONS.filter((m) => m.tier <= lvl && s.guild.done.includes(m.id)).length;
  if (!done) return null;
  const frac = Math.min(1, done / (lvl + 1));
  return { atk: BOND_VALUES.gremio.atk[lvl] * frac, def: BOND_VALUES.gremio.def[lvl] * frac };
}

/** Escalón (0..3) de cada misión elegida: solo se elige una por escalón. */
const pickedTiers = (s: GameState) => new Set(Object.keys(s.guild.missions).map((id) => GUILD_BY_ID[id].tier));

/** Misiones elegidas que aún no se completan. */
export const activeMissions = (s: GameState) => Object.keys(s.guild.missions).filter((id) => !s.guild.done.includes(id));

/** Misiones que se pueden elegir: de los escalones alcanzados que aún no tienen misión. */
export function availableMissions(s: GameState) {
  const lvl = guildLevel(s);
  if (lvl < 0) return [];
  const picked = pickedTiers(s);
  return GUILD_MISSIONS.filter((m) => m.tier <= lvl && !picked.has(m.tier) && m.available !== false);
}

export function acceptMission(state: GameState, id: string): Result {
  if (!availableMissions(state).some((m) => m.id === id)) return fail(tx('No puedes elegir esa misión ahora.'));
  const s = clone(state);
  s.guild.missions[id] = {
    baseXpMora: s.run.moraOnXp,
    baseRefreshMora: s.run.moraOnRefresh,
    wins: 0,
    noMoraNodes: 0,
    noRefreshNodes: 0,
  };
  s.log.push(tx('Gremio: eliges la misión "{0}".', GUILD_BY_ID[id].text));
  checkGuild(s);
  return ok(s);
}

/** Progreso de una misión elegida: [actual, meta]. */
export function missionProgress(s: GameState, id: string): [number, number] {
  const p = s.guild.missions[id] ?? {
    baseXpMora: s.run.moraOnXp,
    baseRefreshMora: s.run.moraOnRefresh,
    wins: 0,
    noMoraNodes: 0,
    noRefreshNodes: 0,
  };
  const units = [...s.field.map((f) => f.uid), ...s.bench].map((u) => s.units[u]);
  const tier3 = units.filter((u) => u.tier === 3).length;
  switch (id) {
    case 'g_racha':
      return [Math.min(3, p.wins), 3];
    case 'g_norefresh':
      return [Math.min(6, p.noRefreshNodes), 6];
    case 'g_xp12':
      return [Math.min(12, s.run.moraOnXp - p.baseXpMora), 12];
    case 'g_nivel4':
      return [Math.min(4, s.level), 4];
    case 'g_tier3':
      return [Math.min(1, tier3), 1];
    case 'g_refresh20':
      return [Math.min(20, s.run.moraOnRefresh - p.baseRefreshMora), 20];
    case 'g_dostier3':
      return [Math.min(2, tier3), 2];
    case 'g_nivel5':
      return [Math.min(5, s.level), 5];
    case 'g_nivel6':
      return [Math.min(6, s.level), 6];
    case 'g_nomora3':
      return [Math.min(3, p.noMoraNodes), 3];
  }
  return [0, 1];
}

/** Avanza contadores de las misiones activas. */
function forEachActive(s: GameState, fn: (p: GuildState['missions'][string]) => void) {
  for (const id of activeMissions(s)) fn(s.guild.missions[id]);
}

/** Completa las misiones elegidas que se cumplan con su escalón activo. Devuelve mensajes. */
function checkGuild(s: GameState): string[] {
  const out: string[] = [];
  for (const id of activeMissions(s)) {
    const m = GUILD_BY_ID[id];
    if (guildLevel(s) < m.tier) continue;
    const [cur, goal] = missionProgress(s, id);
    if (cur < goal) continue;
    s.guild.done.push(id);
    out.push(...completeMission(s, id));
  }
  return out;
}

function completeMission(s: GameState, id: string): string[] {
  const m = GUILD_BY_ID[id];
  const msgs = [tx('Gremio: ¡misión completada! "{0}"', m.text)];
  if (m.reward === 'mora5') {
    s.mora += 5;
    msgs.push(tx('Gremio: +5 Mora'));
  } else if (m.reward === 'gremioUnit') {
    const members = CHARACTERS.filter((c) => c.rarity <= 2 && c.bonds.includes('gremio'));
    const pick = withRng(s, (rng) => rng.pick(members));
    msgs.push(tx('Gremio: {0}', grantUnit(s, pick.id)));
  } else {
    const premium = m.reward === 'commissionPremium';
    s.commissions.push(premium ? 'premium' : 'normal');
    msgs.push(tx('Gremio: obtienes una Comisión de Copia{0}. Úsala sobre un personaje para recibir una copia.', premium ? tx(' Premium') : ''));
  }
  s.log.push(...msgs);
  return msgs;
}

/** Comisión de copia normal: hasta 3★. La Premium sirve para cualquier rareza. */
export const COMMISSION_MAX: Record<'normal' | 'premium', Rarity> = {
  normal: 3,
  premium: 5,
};

/** Usa una comisión de copia sobre un personaje del campo o la banca: recibes una copia base. */
export function useCommission(state: GameState, idx: number, uid: number): Result {
  if (state.phase !== 'shop') return fail(tx('Solo en la fase de tienda.'));
  const kind = state.commissions?.[idx];
  const unit = state.units[uid];
  if (!kind || !unit) return fail(tx('No se puede usar.'));
  const c = getChar(unit.charId);
  if (c.obtain || unit.charId === 'mavuika') return fail(tx('{0} no se puede copiar.', c.name));
  if (c.rarity > COMMISSION_MAX[kind])
    return fail(kind === 'normal' ? tx('La Comisión de Copia solo sirve hasta 3★; usa una Premium.') : tx('No se puede copiar.'));
  const s = clone(state);
  s.commissions.splice(idx, 1);
  s.log.push(tx('Comisión de Copia{0}: {1}', kind === 'premium' ? tx(' Premium') : '', grantUnit(s, unit.charId)));
  return ok(s);
}

export function chooseCommission(state: GameState, charId: string): Result {
  if (!state.commission || !state.commission.options.includes(charId)) return fail(tx('No hay comisión para elegir.'));
  const s = clone(state);
  if (s.commission!.premium && getChar(charId).rarity === 5) s.run.premium5Planes.push(Math.floor(s.node / 6));
  s.commission = null;
  s.log.push(tx('Comisión de copia: {0}', grantUnit(s, charId)));
  return ok(s);
}
