import {
  BENCH_SIZE,
  BOSS_LOSS_PENALTY,
  COPIES_TO_MERGE,
  COST,
  DAMAGE_PER_10_PERCENT,
  FIELD_SIZE,
  INTEREST,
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
import { BOND_VALUES, bondLevel, computeBonds } from './bonds';
import { simulateCombat, type CombatResult } from './combat';
import { CHARACTERS, charsOfRarity, getChar } from './data';
import { encounterFor, nodeInfo } from './enemies';
import { Rng } from './rng';
import type { GameState, NodeOutcome, Rarity, Tier, Unit, Zone } from './types';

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

export const fieldCapacity = (s: GameState) => FIELD_SIZE[s.level - 1];
export const xpNeeded = (s: GameState) => (s.level >= MAX_LEVEL ? 0 : XP_TO_LEVEL[s.level - 1]);
export const fieldCharIds = (s: GameState) => s.field.map((f) => s.units[f.uid].charId);
export const currentBonds = (s: GameState) => computeBonds(fieldCharIds(s));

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
    log: ['¡Comienza la partida! Recibes 5 Mora y un personaje de 1★.'],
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

function pickFromPool(s: GameState, rng: Rng, rarity: Rarity): string | null {
  for (let r = rarity; r >= 1; r--) {
    const options = charsOfRarity(r as Rarity).filter((c) => s.pool[c.id] > 0);
    const total = options.reduce((sum, c) => sum + s.pool[c.id], 0);
    if (total === 0) continue;
    let x = rng.next() * total;
    for (const c of options) {
      if (x < s.pool[c.id]) return c.id;
      x -= s.pool[c.id];
    }
  }
  return null;
}

/** Devuelve al pool lo que había en la tienda y saca 5 personajes nuevos. */
function rollShop(s: GameState) {
  for (const id of s.shop) if (id) s.pool[id]++;
  s.shop = withRng(s, (rng) => {
    const out: (string | null)[] = [];
    for (let i = 0; i < SHOP_SIZE; i++) {
      const id = pickFromPool(s, rng, rollRarity(s, rng));
      if (id) s.pool[id]--;
      out.push(id);
    }
    return out;
  });
}

export function refreshShop(state: GameState): Result {
  if (state.phase !== 'shop') return fail('Solo puedes refrescar en la fase de tienda.');
  const s = clone(state);
  if (s.freeRefreshes > 0) s.freeRefreshes--;
  else if (s.mora >= REFRESH_COST) s.mora -= REFRESH_COST - nodKraiDiscount(s);
  else return fail(`Necesitas ${REFRESH_COST} Mora para refrescar.`);
  s.shopLocked = false;
  rollShop(s);
  return ok(s);
}

function nodKraiDiscount(_s: GameState): number {
  return 0; // Nod Krai no está en esta versión.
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
      if (u.tier >= 3) continue;
      const key = `${u.charId}:${u.tier}`;
      (groups[key] ??= []).push(uid);
    }
    for (const [key, uids] of Object.entries(groups)) {
      const [charId, tierStr] = key.split(':');
      const need = COPIES_TO_MERGE(getChar(charId).rarity);
      if (uids.length < need) continue;
      const used = uids.slice(0, need);
      // La unidad mejorada queda donde estaba la primera que esté en el campo (si hay).
      const keep = used.find((u) => s.field.some((f) => f.uid === u)) ?? used[0];
      for (const u of used) {
        if (u === keep) continue;
        s.field = s.field.filter((f) => f.uid !== u);
        s.bench = s.bench.filter((b) => b !== u);
        delete s.units[u];
      }
      s.units[keep].tier = (Number(tierStr) + 1) as Tier;
      messages.push(`${getChar(charId).name} sube a Tier ${s.units[keep].tier}`);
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
  if (state.phase !== 'shop') return fail('Solo puedes comprar en la fase de tienda.');
  const id = state.shop[slot];
  if (!id) return fail('Ese espacio está vacío.');
  const cost = COST[getChar(id).rarity];
  if (state.mora < cost) return fail(`Necesitas ${cost} Mora.`);
  if (state.bench.length >= BENCH_SIZE && !wouldMerge(state, id)) return fail('La banca está llena.');
  const s = clone(state);
  s.mora -= cost;
  s.shop[slot] = null;
  addUnit(s, id);
  s.log.push(...mergeAll(s));
  return ok(s);
}

export function sell(state: GameState, uid: number): Result {
  if (state.phase !== 'shop') return fail('Solo puedes vender en la fase de tienda.');
  const unit = state.units[uid];
  if (!unit) return fail('Esa unidad no existe.');
  const s = clone(state);
  s.mora += sellValue(unit);
  s.pool[unit.charId] += copiesIn(unit);
  s.field = s.field.filter((f) => f.uid !== uid);
  s.bench = s.bench.filter((b) => b !== uid);
  delete s.units[uid];
  return ok(s);
}

export function buyXp(state: GameState): Result {
  if (state.phase !== 'shop') return fail('Solo puedes comprar experiencia en la fase de tienda.');
  if (state.level >= MAX_LEVEL) return fail('Ya estás en el nivel máximo.');
  if (state.mora < XP_BUY_COST) return fail(`Necesitas ${XP_BUY_COST} Mora.`);
  const s = clone(state);
  s.mora -= XP_BUY_COST;
  addXp(s, XP_BUY_AMOUNT);
  return ok(s);
}

function addXp(s: GameState, amount: number) {
  s.xp += amount;
  while (s.level < MAX_LEVEL && s.xp >= XP_TO_LEVEL[s.level - 1]) {
    s.xp -= XP_TO_LEVEL[s.level - 1];
    s.level++;
    s.log.push(`¡Subes a nivel ${s.level}! Ahora caben ${FIELD_SIZE[s.level - 1]} personajes en el campo.`);
  }
  if (s.level >= MAX_LEVEL) s.xp = 0;
}

// ---------- Campo ----------

export function moveToField(state: GameState, uid: number, zone: Zone = 'on'): Result {
  if (state.phase !== 'shop') return fail('Solo puedes mover personajes en la fase de tienda.');
  if (!state.bench.includes(uid)) return fail('Esa unidad no está en la banca.');
  if (state.field.length >= fieldCapacity(state)) return fail(`El campo está lleno (nivel ${state.level}: ${fieldCapacity(state)} personajes).`);
  const s = clone(state);
  s.bench = s.bench.filter((b) => b !== uid);
  s.field.push({ uid, zone });
  return ok(s);
}

export function moveToBench(state: GameState, uid: number): Result {
  if (state.phase !== 'shop') return fail('Solo puedes mover personajes en la fase de tienda.');
  if (!state.field.some((f) => f.uid === uid)) return fail('Esa unidad no está en el campo.');
  if (state.bench.length >= BENCH_SIZE) return fail('La banca está llena.');
  const s = clone(state);
  s.field = s.field.filter((f) => f.uid !== uid);
  s.bench.push(uid);
  return ok(s);
}

export function setZone(state: GameState, uid: number, zone: Zone): Result {
  const s = clone(state);
  const slot = s.field.find((f) => f.uid === uid);
  if (!slot) return fail('Esa unidad no está en el campo.');
  slot.zone = zone;
  return ok(s);
}

/** Pone a un personaje On-Field al frente (primero en el orden). */
export function moveToFront(state: GameState, uid: number): Result {
  const s = clone(state);
  const slot = s.field.find((f) => f.uid === uid);
  if (!slot) return fail('Esa unidad no está en el campo.');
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
  if (s.phase !== 'shop') return 'No estás en la fase de tienda.';
  if (!s.field.some((f) => f.zone === 'on')) return 'Necesitas al menos un personaje On-Field.';
  return null;
}

/** Simula el combate del nodo actual. No cambia el estado: el resultado se aplica con resolveNode. */
export function runCombat(s: GameState): CombatResult {
  const info = nodeInfo(s.node);
  const allies = s.field.map((f) => ({ charId: s.units[f.uid].charId, tier: s.units[f.uid].tier, zone: f.zone }));
  const adeptus = s.adeptusChoice ?? defaultAdeptus(s);
  return simulateCombat(allies, encounterFor(s.node, isMadness(s)), NODE_TIME[info.type], s.rngState ^ (s.node * 7919), adeptus);
}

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
  const won = result.won;
  const extra: string[] = [];

  let damage = 0;
  if (!won) {
    const remainingTens = Math.floor((1 - result.completion) * 10 + 1e-9);
    damage = remainingTens * DAMAGE_PER_10_PERCENT + (info.type === 'jefe' ? BOSS_LOSS_PENALTY : LOSS_PENALTY)[info.plane];
  }
  s.hp = Math.max(0, s.hp - damage);

  if (won) {
    s.winStreak++;
    s.lossStreak = 0;
  } else {
    s.lossStreak++;
    s.winStreak = 0;
  }

  const breakdown: { label: string; amount: number }[] = [];
  const interest = INTEREST(s.mora);
  if (interest) breakdown.push({ label: 'Interés', amount: interest });
  breakdown.push({ label: 'Combate completado', amount: MORA_PER_NODE });
  if (won) breakdown.push({ label: 'Victoria', amount: MORA_WIN });
  const ws = WIN_STREAK_BONUS(s.winStreak);
  if (ws) breakdown.push({ label: `Racha de ${s.winStreak} victorias`, amount: ws });
  const ls = LOSS_STREAK_BONUS(s.lossStreak);
  if (ls) breakdown.push({ label: `Racha de ${s.lossStreak} derrotas`, amount: ls });

  if (won && info.type === 'elite') {
    withRng(s, (rng) => {
      const roll = rng.int(3);
      if (roll === 0) {
        breakdown.push({ label: 'Recompensa de Élite', amount: 10 });
      } else if (roll === 1) {
        s.freeRefreshes = Math.min(MAX_FREE_REFRESHES, s.freeRefreshes + 5);
        extra.push('Recompensa de Élite: 5 refrescadas gratis');
      } else {
        addXp(s, 8);
        extra.push('Recompensa de Élite: 8 de experiencia');
      }
    });
  }
  if (won && info.type === 'recompensa') {
    const rarities = REWARD_RARITIES[info.plane];
    const id = withRng(s, (rng) => pickFromPool(s, rng, rng.pick(rarities)));
    if (id) {
      if (s.bench.length < BENCH_SIZE || wouldMerge(s, id)) {
        s.pool[id]--;
        addUnit(s, id);
        extra.push(`Recompensa: ${getChar(id).name} (${getChar(id).rarity}★)`);
        extra.push(...mergeAll(s));
      } else {
        const value = COST[getChar(id).rarity];
        breakdown.push({ label: `Recompensa (banca llena): ${getChar(id).name}`, amount: value });
      }
    }
  }

  // Dado Clarividente de Yelan.
  const rw = result.rewards;
  if (rw) {
    if (rw.mora) breakdown.push({ label: 'Dado de Yelan', amount: rw.mora });
    if (rw.refreshes) {
      s.freeRefreshes = Math.min(MAX_FREE_REFRESHES, s.freeRefreshes + rw.refreshes);
      extra.push(`Dado de Yelan: ${rw.refreshes} refrescadas gratis`);
    }
    for (const id of rw.units) {
      if (s.pool[id] > 0 && (s.bench.length < BENCH_SIZE || wouldMerge(s, id))) {
        s.pool[id]--;
        addUnit(s, id);
        extra.push(`Dado de Yelan: ${getChar(id).name}`);
        extra.push(...mergeAll(s));
      }
    }
  }

  const moraGained = breakdown.reduce((sum, b) => sum + b.amount, 0);
  s.mora += moraGained;
  addXp(s, XP_PER_NODE);

  const outcome: NodeOutcome = { won, completion: result.completion, damageTaken: damage, moraGained, moraBreakdown: breakdown, extra };
  s.lastOutcome = outcome;
  s.log.push(`Nodo ${info.label}: ${won ? 'victoria' : 'derrota'} (${Math.round(result.completion * 100)}%). ${damage ? `−${damage} de vida. ` : ''}+${moraGained} Mora.`);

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
  s.node++;
  s.phase = 'shop';
  const liy = bondLevel(currentBonds(s), 'liyue');
  if (liy >= 0) {
    const m = BOND_VALUES.liyue.mora[liy];
    s.mora += m;
    s.log.push(`Liyue: +${m} Mora al iniciar el nodo.`);
  }
  if (s.shopLocked) s.shopLocked = false;
  else rollShop(s);
  return s;
}
