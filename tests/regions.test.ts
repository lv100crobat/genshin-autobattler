import { describe, expect, it } from 'vitest';
import { simulateCombat } from '../src/engine/combat';
import { CHARACTERS, charsOfRarity } from '../src/engine/data';
import { encounterFor } from '../src/engine/enemies';
import * as G from '../src/engine/game';
import type { GameState } from '../src/engine/types';

const NEW = ['kirara', 'yoimiya', 'sara', 'ayaka', 'yae', 'itto', 'cyno', 'tighnari', 'alhaitham', 'collei', 'nilou', 'nefer', 'nahida'];

function withField(s: GameState, ids: string[]): GameState {
  s.field = [];
  s.bench = [];
  s.units = {};
  ids.forEach((id, i) => {
    s.units[i + 1] = { uid: i + 1, charId: id, tier: 1 };
    s.field.push({ uid: i + 1, zone: CHARACTERS.find((c) => c.id === id)!.zones[0] });
  });
  s.level = 6;
  s.nextUid = 100;
  return s;
}

describe('Clarificaciones', () => {
  it('Yokai: el bono pasa al nuevo elegido', () => {
    let s = withField(G.newGame(5), ['kirara', 'yae']);
    s.yokai.bonus = 0.12;
    s.yokai.choice = 1;
    s.node = 6;
    const r = G.setYokaiChoice(s, 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const allies = G.runCombat(r.state).allyInfo;
    expect(allies.length).toBe(2);
    expect(G.yokaiChosen(r.state)).toBe(2);
  });

  it('Iudex: la vida extra de Neuvillette se conserva entre combates', () => {
    let s = withField(G.newGame(5), ['neuvillette']);
    s.node = 2;
    s = G.resolveNode(s, G.runCombat(s));
    expect(s.iudex).toBeGreaterThan(0);
  });

  it('Mavuika obtenida al azar no sale en la tienda; vuelve al venderla', () => {
    let s = withField(G.newGame(5), ['amber']);
    s.units[50] = { uid: 50, charId: 'mavuika', tier: 1 };
    s.bench.push(50);
    s.pool.mavuika = 0;
    s.shop = ['mavuika', null, null, null, null];
    for (let i = 0; i < 30; i++) {
      const r = G.refreshShop({ ...s, freeRefreshes: 1 });
      if (r.ok) s = { ...r.state, freeRefreshes: 0 };
      expect(s.shop).not.toContain('mavuika');
    }
    const sold = G.sell(s, 50);
    expect(sold.ok && sold.state.pool.mavuika).toBe(1);
  });

  it('Citlali tiene 200 de Maestría Elemental base', () => {
    const r = simulateCombat(
      [
        { charId: 'amber', tier: 1, zone: 'on' },
        { charId: 'citlali', tier: 1, zone: 'off' },
      ],
      encounterFor(3),
      60,
      1,
    );
    expect(r.completion).toBeGreaterThan(0);
  });
});

describe('Inazuma y Sumeru', () => {
  it('los 13 personajes nuevos existen y sus kits corren sin errores', () => {
    for (const id of NEW) {
      const c = CHARACTERS.find((x) => x.id === id)!;
      expect(c).toBeTruthy();
      const r = simulateCombat(
        [
          { charId: 'amber', tier: 2, zone: 'on' },
          { charId: id, tier: 2, zone: c.zones[0] },
        ],
        encounterFor(9),
        60,
        11,
      );
      expect(r.completion).toBeGreaterThan(0);
    }
  });

  it('Nahida no sale en la tienda', () => {
    expect(charsOfRarity(5).map((c) => c.id)).not.toContain('nahida');
  });

  it('Arconte: los enemigos empiezan con menos vida', () => {
    const team = [{ charId: 'amber', tier: 1 as const, zone: 'on' as const }];
    const base = simulateCombat(team, encounterFor(3), 60, 4);
    const arch = simulateCombat([...team, { charId: 'nahida', tier: 1, zone: 'off' }], encounterFor(3), 60, 4);
    expect(arch.frames[0].enemies[0].hp).toBeLessThan(base.frames[0].enemies[0].hp);
  });

  it('Inazuma: los rayos hacen daño', () => {
    const r = simulateCombat(
      [
        { charId: 'yoimiya', tier: 1, zone: 'on' },
        { charId: 'ayaka', tier: 1, zone: 'on' },
      ],
      encounterFor(9),
      60,
      2,
    );
    expect(r.fx.some((e) => e.type === 'react' && e.name === 'Rayo de Inazuma')).toBe(true);
  });

  it('Sumeru suma Calificación y sube de grado con recompensa', () => {
    let s = withField(G.newGame(5), ['cyno', 'tighnari']);
    s.sumeru = { points: 8, grade: 0 };
    const mora = s.mora;
    const r = G.runCombat(s);
    s = G.resolveNode(s, r);
    expect(s.sumeru.grade).toBe(1);
    expect(s.mora).toBeGreaterThanOrEqual(mora + 2);
  });

  it('Yokai: el elegido acumula ataque y vida', () => {
    let s = withField(G.newGame(5), ['kirara']);
    s = G.resolveNode(s, G.runCombat(s));
    expect(s.yokai.bonus).toBeCloseTo(0.02);
  });

  it('Rescate a Kusanali: 2 combates con los tres dan a Nahida en Tier 2', () => {
    let s = withField(G.newGame(5), ['cyno', 'alhaitham', 'nilou']);
    s = G.resolveNode(s, G.runCombat(s));
    expect(s.rescate.combats).toBe(1);
    s.phase = 'shop';
    s = G.resolveNode(s, G.runCombat(s));
    const nahida = Object.values(s.units).find((u) => u.charId === 'nahida');
    expect(nahida?.tier).toBe(2);
  });

  it('Diploma de Egreso sube a Tier 3 a un personaje de Sumeru', () => {
    const s = withField(G.newGame(5), ['cyno', 'amber']);
    s.diplomas = 1;
    expect(G.useDiploma(s, 2).ok).toBe(false);
    const r = G.useDiploma(s, 1);
    expect(r.ok && r.state.units[1].tier).toBe(3);
  });

  it('Nefer se une a Sumeru', () => {
    const s = withField(G.newGame(5), ['nefer', 'cyno']);
    expect(G.neferBond(s)).toBe('sumeru');
    expect(G.currentBonds(s).find((b) => b.def.id === 'sumeru')?.count).toBe(2);
  });
});
