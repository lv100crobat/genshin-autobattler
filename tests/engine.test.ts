import { describe, expect, it } from 'vitest';
import { computeBonds } from '../src/engine/bonds';
import { simulateCombat } from '../src/engine/combat';
import { INTEREST, LOSS_STREAK_BONUS, WIN_STREAK_BONUS } from '../src/engine/config';
import { encounterFor } from '../src/engine/enemies';
import { buy, buyXp, copiesIn, newGame, resolveNode, sell, sellValue } from '../src/engine/game';
import type { GameState } from '../src/engine/types';

function giveShop(s: GameState, ids: string[]): GameState {
  return { ...s, shop: ids, mora: 99 };
}

describe('economía', () => {
  it('interés: +1 por cada 10 Mora, máximo +3', () => {
    expect(INTEREST(9)).toBe(0);
    expect(INTEREST(25)).toBe(2);
    expect(INTEREST(80)).toBe(3);
  });
  it('rachas', () => {
    expect(WIN_STREAK_BONUS(1)).toBe(0);
    expect(WIN_STREAK_BONUS(2)).toBe(1);
    expect(WIN_STREAK_BONUS(5)).toBe(2);
    expect(WIN_STREAK_BONUS(9)).toBe(3);
    expect(LOSS_STREAK_BONUS(3)).toBe(1);
    expect(LOSS_STREAK_BONUS(4)).toBe(2);
  });
  it('partida nueva: 5 Mora, 100 de vida y un 1★ en el campo', () => {
    const s = newGame(42);
    expect(s.mora).toBe(5);
    expect(s.hp).toBe(100);
    expect(s.field).toHaveLength(1);
    expect(s.shop).toHaveLength(5);
  });
});

describe('tienda y Tiers', () => {
  it('3 copias de un 1★ suben a Tier 2 y se venden por todo lo pagado', () => {
    let s = giveShop(newGame(1), ['amber', 'amber', 'amber', null as unknown as string, null as unknown as string]);
    for (const slot of [0, 1, 2]) {
      const r = buy(s, slot);
      if (!r.ok) throw new Error(r.error);
      s = r.state;
    }
    const ambers = Object.values(s.units).filter((u) => u.charId === 'amber');
    const t2 = ambers.find((u) => u.tier === 2)!;
    expect(t2).toBeTruthy();
    expect(copiesIn(t2)).toBe(3);
    expect(sellValue(t2)).toBe(3);
    const before = s.mora;
    const r = sell(s, t2.uid);
    expect(r.ok && r.state.mora).toBe(before + 3);
  });
  it('los 5★ suben de Tier con 2 copias', () => {
    let s = giveShop(newGame(2), ['xiao', 'xiao', null as unknown as string, null as unknown as string, null as unknown as string]);
    for (const slot of [0, 1]) s = (buy(s, slot) as { state: GameState }).state;
    expect(Object.values(s.units).some((u) => u.charId === 'xiao' && u.tier === 2)).toBe(true);
  });
  it('comprar XP sube de nivel con la curva 2 / 6 / 10 / 16 / 24', () => {
    let s = { ...newGame(3), mora: 100 };
    s = (buyXp(s) as { state: GameState }).state; // 4 XP: nivel 2 con 2 sobrantes
    expect(s.level).toBe(2);
    expect(s.xp).toBe(2);
  });
});

describe('lazos', () => {
  it('cuenta personajes distintos y el escalón alcanzado', () => {
    const bonds = computeBonds(['amber', 'jean', 'klee', 'klee']);
    const mon = bonds.find((b) => b.def.id === 'mondstadt')!;
    expect(mon.count).toBe(3);
    expect(mon.level).toBe(1);
  });
});

describe('combate', () => {
  it('es determinista con la misma semilla', () => {
    const team = [{ charId: 'amber', tier: 1 as const, zone: 'on' as const }, { charId: 'xiangling', tier: 1 as const, zone: 'off' as const }];
    const a = simulateCombat(team, encounterFor(2), 60, 123);
    const b = simulateCombat(team, encounterFor(2), 60, 123);
    expect(a.completion).toBe(b.completion);
    expect(a.events).toEqual(b.events);
  });
  it('produce reacciones elementales', () => {
    const team = [{ charId: 'amber', tier: 1 as const, zone: 'on' as const }, { charId: 'fischl', tier: 1 as const, zone: 'off' as const }];
    const r = simulateCombat(team, encounterFor(2), 60, 5);
    expect(r.events.some((e) => e.text.includes('Sobrecarga'))).toBe(true);
  });
  it('perder aplica el daño de la barra más el castigo del Plano', () => {
    const s = { ...newGame(9), node: 2 };
    const out = resolveNode(s, { won: false, completion: 0.55, duration: 60, frames: [], events: [], allyInfo: [], enemyInfo: [], damageByAlly: {} });
    // 40% sin completar = 4 × 2 = 8, más 5 del Plano 1.
    expect(out.lastOutcome!.damageTaken).toBe(13);
    expect(out.hp).toBe(87);
  });
});
