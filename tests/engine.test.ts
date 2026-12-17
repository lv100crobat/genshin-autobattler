import { describe, expect, it } from 'vitest';
import { computeBonds } from '../src/engine/bonds';
import { simulateCombat } from '../src/engine/combat';
import { INTEREST, LOSS_STREAK_BONUS, WIN_STREAK_BONUS } from '../src/engine/config';
import { encounterFor, nodeInfo } from '../src/engine/enemies';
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
  it('los 5★ también necesitan 3 copias por Tier (9 para Tier 3)', () => {
    let s = giveShop(newGame(2), ['xiao', 'xiao', 'xiao', null as unknown as string, null as unknown as string]);
    s = (buy(s, 0) as { state: GameState }).state;
    s = (buy(s, 1) as { state: GameState }).state;
    expect(Object.values(s.units).some((u) => u.charId === 'xiao' && u.tier === 2)).toBe(false);
    s = (buy(s, 2) as { state: GameState }).state;
    const t2 = Object.values(s.units).find((u) => u.charId === 'xiao' && u.tier === 2)!;
    expect(copiesIn(t2)).toBe(3);
    expect(copiesIn({ ...t2, tier: 3 })).toBe(9);
  });
  it('empieza en nivel 1 con 0 XP y sigue la curva 4 / 12 / 40 / 52 / 72', () => {
    let s = { ...newGame(3), mora: 200 };
    expect(s.level).toBe(1);
    expect(s.xp).toBe(0);
    s = (buyXp(s) as { state: GameState }).state; // 4 XP: nivel 2 con 0 sobrantes
    expect(s.level).toBe(2);
    expect(s.xp).toBe(0);
    for (let i = 0; i < 3; i++) s = (buyXp(s) as { state: GameState }).state; // 12 XP: nivel 3
    expect(s.level).toBe(3);
    expect(s.xp).toBe(0);
  });
  it('Locura: 2 nodos al azar en los Planos 2 y 3, nunca de Recompensa', () => {
    for (let seed = 1; seed < 30; seed++) {
      const s = newGame(seed);
      expect(s.madness.filter((n) => n >= 6 && n < 12)).toHaveLength(2);
      expect(s.madness.filter((n) => n >= 12)).toHaveLength(2);
      expect(s.madness.every((n) => nodeInfo(n).type !== 'recompensa')).toBe(true);
    }
    const normal = encounterFor(9)[0];
    const mad = encounterFor(9, true)[0];
    expect(mad.hp / normal.hp).toBeCloseTo(1.75, 1);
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
    const team = [
      { charId: 'amber', tier: 1 as const, zone: 'on' as const },
      { charId: 'xiangling', tier: 1 as const, zone: 'off' as const },
    ];
    const a = simulateCombat(team, encounterFor(2), 60, 123);
    const b = simulateCombat(team, encounterFor(2), 60, 123);
    expect(a.completion).toBe(b.completion);
    expect(a.events).toEqual(b.events);
  });
  it('produce reacciones elementales', () => {
    const team = [
      { charId: 'amber', tier: 1 as const, zone: 'on' as const },
      { charId: 'fischl', tier: 1 as const, zone: 'off' as const },
    ];
    const r = simulateCombat(team, encounterFor(2), 60, 5);
    expect(r.events.some((e) => e.text.includes('Sobrecarga'))).toBe(true);
  });
  it('los On-Field no mueren: reviven con 70% y el combate pierde 20 s', () => {
    const team = [{ charId: 'amber', tier: 1 as const, zone: 'on' as const }];
    const r = simulateCombat(team, encounterFor(17), 150, 7);
    expect(r.revives).toBeGreaterThan(0);
    expect(r.timeLimit).toBe(150 - 20 * r.revives);
    expect(r.frames.every((f) => f.allies.every((a) => a.hp > 0))).toBe(true);
  });
  it('fuera de su zona un personaje no usa habilidades', () => {
    const off = simulateCombat(
      [
        { charId: 'amber', tier: 1, zone: 'on' },
        { charId: 'fischl', tier: 1, zone: 'on' },
      ],
      encounterFor(2),
      60,
      3,
    );
    expect(off.allyInfo[1].active).toBe(false);
    const on = simulateCombat(
      [
        { charId: 'amber', tier: 1, zone: 'on' },
        { charId: 'fischl', tier: 1, zone: 'off' },
      ],
      encounterFor(2),
      60,
      3,
    );
    expect(on.allyInfo[1].active).toBe(true);
  });
  it('perder aplica el daño de la barra más el castigo del Plano', () => {
    const s = { ...newGame(9), node: 2 };
    const out = resolveNode(s, {
      won: false,
      completion: 0.55,
      duration: 60,
      timeLimit: 60,
      revives: 0,
      frames: [],
      events: [],
      allyInfo: [],
      enemyInfo: [],
      damageByAlly: {},
      rewards: { mora: 0, refreshes: 0, units: [] },
      fx: [],
    });
    // 40% sin completar = 4 × 2 = 8, más 5 del Plano 1.
    expect(out.lastOutcome!.damageTaken).toBe(13);
    expect(out.hp).toBe(87);
  });
});
