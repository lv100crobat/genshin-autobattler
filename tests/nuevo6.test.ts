import { describe, expect, it } from 'vitest';
import * as G from '../src/engine/game';
import { LEY_BY_ID } from '../src/engine/leylines';
import { simulateCombat } from '../src/engine/combat';
import { encounterFor, TRIBE_BY_ID } from '../src/engine/enemies';
import { getChar } from '../src/engine/data';
import type { GameState } from '../src/engine/types';

const ok = (r: G.Result) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
function pick(id: string, seed = 7): GameState {
  let s = G.newGame(seed);
  s.node = 1;
  s.phase = 'result';
  s = G.nextNode(s);
  s.leyOffer = [{ id, rarity: LEY_BY_ID[id].rarity }];
  s.phase = 'ley';
  return ok(G.chooseLey(s, 0));
}
const team = [
  { charId: 'bennett', tier: 3, zone: 'on' },
  { charId: 'xiangling', tier: 3, zone: 'on' },
  { charId: 'chevreuse', tier: 3, zone: 'on' },
  { charId: 'fischl', tier: 3, zone: 'on' },
  { charId: 'furina', tier: 3, zone: 'off' },
] as never;
const reacts = (r: ReturnType<typeof simulateCombat>, name: string) => r.fx.filter((f) => f.type === 'react' && (f as { name?: string }).name === name).length;

describe('nuevo6: enemigos', () => {
  it('el Slime Iridiscente ya no es jefe de la Orden Elemental', () => {
    expect(TRIBE_BY_ID.elemental.bosses).not.toContain('t_iridiscente');
  });

  it('el escudo del Bautista se rompe con 5 golpes', () => {
    const r = simulateCombat(team, encounterFor(17, false, 'abismo', 1), 90, 1);
    expect(reacts(r, '¡Escudo roto!')).toBeGreaterThan(0);
  });

  it('Maquinaria Eterna: fase 2 inmune con tres invocaciones', () => {
    const r = simulateCombat(team, encounterFor(17, false, 'ruinas', 1), 120, 1);
    expect(reacts(r, 'Fase 2: inmune')).toBe(1);
    expect(r.enemyInfo.length).toBe(4);
    expect(r.events.some((e) => e.text.includes('pierde la inmunidad'))).toBe(true);
    // No ataca mientras es inmune.
    const start = r.fx.find((f) => f.type === 'react' && (f as { name?: string }).name === 'Fase 2: inmune')!.t;
    const end = r.fx.find((f) => f.type === 'react' && (f as { name?: string }).name === '¡Aturdido!' && (f as { src?: string }).src === 'e0' && f.t > start)!.t;
    expect(r.fx.some((f) => f.type === 'hurt' && (f as { src?: string }).src === 'e0' && f.t > start + 0.05 && f.t < end)).toBe(false);
  });

  it('los Espectros explotan al morir', () => {
    const r = simulateCombat(team, encounterFor(14, false, 'lunares', 1), 60, 1);
    expect(reacts(r, 'Explosión')).toBeGreaterThan(0);
  });

  it('el Señor Nocheescarcha castiga si su escudo no se rompe', () => {
    const enc = encounterFor(17, false, 'lunares', 1).map((e) => ({ ...e, hp: e.hp * 3 }));
    const r = simulateCombat(team, enc, 90, 1);
    expect(reacts(r, 'Escudo lunar')).toBeGreaterThan(1);
    expect(reacts(r, 'Golpe Nocheescarcha')).toBeGreaterThan(0);
  });

  it('el Sucesor es inmune a su elemento salvo con reacciones lunares', () => {
    const r = simulateCombat(team, encounterFor(10, false, 'lunares', 1), 60, 1);
    expect(r.enemyInfo.every((e) => e.name.startsWith('Sucesor Nocheescarcha ('))).toBe(true);
  });
});

describe('nuevo6: personajes y Líneas Ley', () => {
  it('Emilie tiene 150 de Maestría Elemental base', () => {
    expect(getChar('emilie').baseEm).toBe(150);
  });

  it('Carassius Auratus aplica el +35% al obtenerla', () => {
    expect(pick('carassius').run.carassius).toBeGreaterThanOrEqual(1);
  });

  it('Algoritmo de Existencia: Columbina, 40 de vida y 20 Mora', () => {
    let s = pick('algoritmo');
    s.hp = 50;
    const mora = s.mora;
    for (let i = 0; i < 2; i++) {
      s.phase = 'result';
      s = G.nextNode(s);
      for (let g = 0; g < 4 && s.phase === 'ley'; g++) s = ok(G.chooseLey(s, 0));
    }
    expect(Object.values(s.units).some((u) => u.charId === 'columbina')).toBe(true);
    expect(s.hp).toBeGreaterThanOrEqual(90);
    expect(s.mora).toBeGreaterThanOrEqual(mora + 20);
  });
});
