import { COST, MAX_LEVEL } from './config';
import { getChar } from './data';
import { buy, buyXp, canFight, fieldCapacity, moveToBench, moveToField, nextNode, resolveNode, runCombat, sell, setZone } from './game';
import type { GameState } from './types';

/**
 * Jugador automático sencillo para probar el balance con miles de partidas.
 * No juega perfecto: representa a un jugador promedio.
 */

const LEVEL_TARGET_BY_NODE = [1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5];

function power(s: GameState, uid: number): number {
  const u = s.units[uid];
  const c = getChar(u.charId);
  return c.rarity * [0, 1, 1.7, 2.8][u.tier];
}

function arrange(s: GameState): GameState {
  // Pone en el campo las unidades más fuertes.
  const all = [...s.field.map((f) => f.uid), ...s.bench].sort((a, b) => power(s, b) - power(s, a));
  const best = all.slice(0, fieldCapacity(s));
  for (const f of [...s.field]) if (!best.includes(f.uid)) s = moveToBench(s, f.uid).ok ? (moveToBench(s, f.uid) as { state: GameState }).state : s;
  for (const uid of best) {
    if (!s.field.some((f) => f.uid === uid)) {
      const r = moveToField(s, uid);
      if (r.ok) s = r.state;
    }
  }
  for (const f of s.field) {
    const zones = getChar(s.units[f.uid].charId).zones;
    const zone = zones.includes('on') ? 'on' : 'off';
    const r = setZone(s, f.uid, zone);
    if (r.ok) s = r.state;
  }
  if (!s.field.some((f) => f.zone === 'on') && s.field.length) s = (setZone(s, s.field[0].uid, 'on') as { state: GameState }).state;
  return s;
}

export function botShop(start: GameState): GameState {
  let s = start;
  while (s.level < MAX_LEVEL && s.level < LEVEL_TARGET_BY_NODE[s.node] && s.mora >= 6) {
    const r = buyXp(s);
    if (!r.ok) break;
    s = r.state;
  }
  const owned = new Set([...s.field, ...s.bench.map((uid) => ({ uid }))].map((x) => s.units[x.uid].charId));
  const order = s.shop
    .map((id, slot) => ({ id, slot }))
    .filter((x) => x.id)
    .sort((a, b) => Number(owned.has(b.id!)) - Number(owned.has(a.id!)) || getChar(b.id!).rarity - getChar(a.id!).rarity);
  for (const { id, slot } of order) {
    if (s.mora < COST[getChar(id!).rarity]) continue;
    if (s.bench.length >= 8 && !owned.has(id!)) {
      // Vende la unidad más débil de la banca para hacer espacio.
      const weakest = [...s.bench].sort((a, b) => power(s, a) - power(s, b))[0];
      if (weakest !== undefined && power(s, weakest) < getChar(id!).rarity) s = (sell(s, weakest) as { state: GameState }).state;
      else continue;
    }
    const r = buy(s, slot);
    if (r.ok) s = r.state;
  }
  return arrange(s);
}

export interface BotRun {
  reachedNode: number;
  victory: boolean;
  hp: number;
  level: number;
}

export function playBotGame(newGameState: GameState): BotRun {
  let s = newGameState;
  for (let guard = 0; guard < 40; guard++) {
    s = botShop(s);
    if (canFight(s)) break;
    const result = runCombat(s);
    s = resolveNode(s, result);
    if (s.phase === 'gameover' || s.phase === 'victory') break;
    s = nextNode(s);
  }
  return { reachedNode: s.node, victory: s.phase === 'victory', hp: s.hp, level: s.level };
}
