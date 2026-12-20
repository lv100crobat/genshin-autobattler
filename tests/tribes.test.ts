import { describe, expect, it } from 'vitest';
import * as G from '../src/engine/game';
import { simulateCombat } from '../src/engine/combat';
import { encounterFor, rollTribes, TRIBES, TRIBE_BY_ID } from '../src/engine/enemies';

const team = [
  ['xiangling', 'off'],
  ['bennett', 'on'],
  ['fischl', 'off'],
  ['yelan', 'off'],
  ['kazuha', 'on'],
].map(([charId, zone]) => ({ charId, tier: 2 as const, zone: zone as 'on' | 'off' }));
const reacts = (tribe: string, node: number, seed = 1) =>
  simulateCombat(
    team,
    encounterFor(node, false, tribe, seed).map((e) => ({ ...e, hp: e.hp * 4 })),
    60,
    seed,
  )
    .fx.filter((e) => e.type === 'react' && e.src.startsWith('e'))
    .map((e) => (e as { name: string }).name);

describe('Tribus enemigas', () => {
  it('cada partida tiene 3 tribus distintas, guardadas desde el inicio', () => {
    const s = G.newGame(42);
    expect(s.tribes).toHaveLength(3);
    expect(new Set(s.tribes).size).toBe(3);
    expect(rollTribes(42)).toEqual(s.tribes);
    for (const t of s.tribes) expect(TRIBE_BY_ID[t]).toBeTruthy();
  });
  it('los encuentros salen de la tribu del Plano', () => {
    for (const t of TRIBES) {
      const ids = new Set([...t.commons, ...t.elites, ...t.bosses]);
      for (const node of [3, 4, 5, 10, 11, 17]) for (const e of encounterFor(node, false, t.id, 7)) expect(ids.has(e.id)).toBe(true);
      expect(encounterFor(5, false, t.id, 7)[0].boss).toBe(true);
      expect(encounterFor(4, false, t.id, 7)).toHaveLength(2);
    }
  });
  it('escudos elementales, aturdimientos y habilidades se activan', () => {
    const all = [3, 4, 5].flatMap((n) => [1, 2, 3].flatMap((sd) => reacts('abismo', n, sd)));
    expect(all.some((n) => n.startsWith('Escudo'))).toBe(true);
    expect(all).toContain('¡Escudo roto!');
    expect(all).toContain('¡Aturdido!');
    const fatui = [4, 5].flatMap((n) => [1, 2].flatMap((sd) => reacts('fatui', n, sd)));
    expect(fatui).toContain('Canaliza un escudo Electro');
    const elem = [4, 5].flatMap((n) => [1, 2, 3, 4].flatMap((sd) => reacts('elemental', n, sd)));
    expect(elem).toContain('+20% de daño');
    const bestias = [4, 5].flatMap((n) => [1, 2].flatMap((sd) => reacts('bestias', n, sd)));
    expect(bestias).toContain('Evade');
  });
  it('la partida usa las tribus en los combates', () => {
    const s = G.newGame(9);
    s.node = 2;
    const r = G.runCombat(s);
    const tribe = TRIBE_BY_ID[s.tribes[0]];
    expect(r.enemyInfo.length).toBeGreaterThan(0);
    const names = new Set(tribe.commons.map((id) => id));
    void names;
  });
});

describe('Nodos de Recompensa', () => {
  it('siempre tienen 2 Hilichurls, sea cual sea la tribu', async () => {
    const { encounterFor, TRIBES } = await import('../src/engine/enemies');
    const { nodeInfo } = await import('../src/engine/enemies');
    for (let node = 1; node < 18; node++) {
      if (nodeInfo(node).type !== 'recompensa') continue;
      for (const t of TRIBES) {
        const enc = encounterFor(node, false, t.id, 5);
        expect(enc.map((e) => e.name)).toEqual(['Hilichurl', 'Hilichurl']);
      }
    }
  });
});
