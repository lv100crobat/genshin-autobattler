import { describe, expect, it } from 'vitest';
import { simulateCombat } from '../src/engine/combat';
import { CHARACTERS } from '../src/engine/data';
import { encounterFor } from '../src/engine/enemies';
import * as G from '../src/engine/game';
import type { GameState } from '../src/engine/types';

const NEW = ['bennett', 'kachina', 'mavuika', 'mavuika5', 'xilonen', 'citlali', 'ineffa', 'aino', 'lauma', 'flins', 'linnea', 'columbina'];
const zone = (id: string) => CHARACTERS.find((c) => c.id === id)!.zones[0];
const ally = (id: string) => ({ charId: id, tier: 1 as const, zone: zone(id) });

function withField(s: GameState, ids: string[]): GameState {
  s.field = [];
  s.bench = [];
  s.units = {};
  ids.forEach((id, i) => {
    s.units[i + 1] = { uid: i + 1, charId: id, tier: 1 };
    s.field.push({ uid: i + 1, zone: zone(id) });
  });
  s.level = 6;
  s.nextUid = 100;
  return s;
}

describe('Natlan y Nod Krai', () => {
  it('los personajes nuevos existen y sus kits corren', () => {
    for (const id of NEW) {
      const r = simulateCombat([ally('amber'), ally(id)], encounterFor(9), 60, 3);
      expect(r.completion).toBeGreaterThan(0);
    }
  });

  it('Nightsoul: los de Natlan empiezan con su barra de 25 s', () => {
    const r = simulateCombat([ally('bennett')], encounterFor(3), 60, 3);
    const tok = r.fx.find((e) => e.type === 'token' && e.label === 'Nightsoul');
    expect(tok && tok.type === 'token' && tok.until).toBe(25);
  });

  it('Kachina en Nightsoul hace todo su daño Geo', () => {
    const r = simulateCombat([ally('kachina')], encounterFor(3), 60, 3);
    const early = r.fx.filter((e) => e.type === 'dmg' && e.src === 'a0' && e.t < 20);
    expect(early.length).toBeGreaterThan(0);
    expect(early.every((e) => e.type === 'dmg' && e.el === 'Geo')).toBe(true);
  });

  it('con 2 de Nod Krai, Hydro + Electro es Cargado-Lunar', () => {
    let found = false;
    for (let seed = 1; seed < 8 && !found; seed++) {
      const r = simulateCombat([ally('flins'), ally('aino')], encounterFor(9), 60, seed);
      found = r.fx.some((e) => e.type === 'react' && e.name === 'Cargado-Lunar');
      expect(r.fx.some((e) => e.type === 'react' && e.name === 'Electrocargado')).toBe(false);
    }
    expect(found).toBe(true);
  });

  it('sin 2 de Nod Krai, sigue siendo Electrocargado', () => {
    const r = simulateCombat([ally('flins'), ally('yelan')], encounterFor(9), 60, 2);
    expect(r.fx.some((e) => e.type === 'react' && e.name.includes('Lunar'))).toBe(false);
  });

  it('Florecimiento-Lunar no deja núcleos', () => {
    const r = simulateCombat([ally('aino'), ally('lauma'), ally('tighnari')], encounterFor(9), 60, 4);
    expect(r.fx.some((e) => e.type === 'react' && e.name === 'Florecimiento-Lunar')).toBe(true);
    expect(r.fx.some((e) => e.type === 'react' && e.name === 'Núcleo Dendro')).toBe(false);
  });

  it('Nod Krai 4: refrescar cuesta 1 Mora menos', () => {
    const s = withField(G.newGame(5), ['aino', 'lauma', 'flins', 'linnea']);
    s.mora = 10;
    s.freeRefreshes = 0;
    const r = G.refreshShop(s);
    expect(r.ok && r.state.mora).toBe(9);
  });

  it('los nodos de Recompensa no se pierden', () => {
    const s = withField(G.newGame(5), ['amber']);
    const r = G.runCombat(s);
    const out = G.resolveNode(s, { ...r, won: false, completion: 0.1 });
    expect(out.hp).toBe(100);
    expect(out.lastOutcome?.won).toBe(true);
  });

  it('Mavuika sube una estrella cada 3 combates y a 5★ se vuelve Arconte', () => {
    let s = withField(G.newGame(5), ['mavuika']);
    for (let i = 0; i < 9; i++) {
      s.phase = 'shop';
      s = G.resolveNode(s, G.runCombat(s));
      s.hp = 100;
    }
    expect(s.units[1].charId).toBe('mavuika5');
    expect(s.unlocked).toContain('mavuika5');
    expect(G.currentBonds(s).some((b) => b.def.id === 'arconte' && b.level >= 0)).toBe(true);
    // Es 5★ para siempre: al venderla, la 2★ no vuelve a la tienda.
    s.phase = 'shop';
    const sold = G.sell(s, 1);
    expect(sold.ok && sold.state.pool.mavuika).toBe(0);
    expect(sold.ok && G.uniqueOwned(sold.state, 'mavuika')).toBe(true);
  });

  it('Hexerei: Klee elegida lanza la Bomba Saltarina', () => {
    const s = withField(G.newGame(5), ['klee', 'fischl']);
    const r = G.runCombat(s);
    expect(r.events.some((e) => e.text.includes('Bomba Saltarina'))).toBe(true);
    expect(G.hexereiChosen(s)).toEqual([1, 2]);
  });
});
