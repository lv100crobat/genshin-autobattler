import { describe, expect, it } from 'vitest';
import { simulateCombat } from '../src/engine/combat';
import { CHARACTERS } from '../src/engine/data';
import { encounterFor } from '../src/engine/enemies';
import * as G from '../src/engine/game';
import type { GameState } from '../src/engine/types';

const okState = (r: G.Result) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const zone = (id: string) => CHARACTERS.find((c) => c.id === id)!.zones[0];

function withField(s: GameState, ids: [string, number][]): GameState {
  s.field = [];
  s.bench = [];
  s.units = {};
  ids.forEach(([id, tier], i) => {
    s.units[i + 1] = { uid: i + 1, charId: id, tier: tier as 1 | 2 | 3 };
    s.field.push({ uid: i + 1, zone: zone(id) });
  });
  s.level = 6;
  s.nextUid = 100;
  return s;
}

/** Tira la bendición del inicio de nodo hasta que aparezca una. */
function untilBlessing(s: GameState): GameState {
  for (let i = 0; i < 400; i++) {
    G.rollBlessing(s);
    if (s.blessing.offer.length) return s;
  }
  throw new Error('no apareció ninguna bendición');
}

describe('Bendiciones lunares de Columbina', () => {
  it('no aparecen si Columbina no participó en el último combate', () => {
    const s = withField(G.newGame(3), [['amber', 1]]);
    for (let i = 0; i < 80; i++) {
      G.rollBlessing(s);
      expect(s.blessing.offer).toHaveLength(0);
    }
  });

  it('refrescar también puede sacar una bendición', () => {
    let s = withField(G.newGame(3), [['columbina', 1]]);
    s.blessing.columbinaTier = 1;
    let found = false;
    for (let i = 0; i < 200 && !found; i++) {
      s.freeRefreshes = 1;
      s = okState(G.refreshShop(s));
      found = s.blessing.offer.length === 1 && s.shop[s.shop.length - 1] === null;
    }
    expect(found).toBe(true);
  });

  it('con la tienda bloqueada, la bendición se mantiene al pasar de nodo', () => {
    let s = withField(G.newGame(3), [['columbina', 1]]);
    s.blessing.columbinaTier = 1;
    s = untilBlessing(s);
    const id = s.blessing.offer[0];
    s = okState(G.toggleLock(s));
    s.phase = 'result';
    s = G.nextNode(s);
    expect(s.blessing.offer).toEqual([id]);
  });

  it('Tier 2 ofrece bendiciones de Tier 1 y de Tier 2', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed < 60; seed++) {
      const s = withField(G.newGame(seed), [['columbina', 2]]);
      s.blessing.columbinaTier = 2;
      untilBlessing(s);
      seen.add(
        s.blessing.offer.length === 1 ? (['hexerei', 'fae', 'lunaescarcha', 'nasha', 'herencia', 'escarchada'].includes(s.blessing.offer[0]) ? 2 : 1) : 3,
      );
    }
    expect([...seen].sort()).toEqual([1, 2]);
  });

  it('tras combatir, aparecen en el espacio de la derecha (Tier 1) y solo se compra una por fase', () => {
    let s = withField(G.newGame(3), [['columbina', 1]]);
    s = G.resolveNode(s, G.runCombat(s));
    s = G.nextNode(s);
    if (s.phase === 'ley') s = okState(G.chooseLey(s, 0));
    expect(s.blessing.columbinaTier).toBe(1);
    s = untilBlessing(s);
    expect(s.blessing.offer).toHaveLength(1);
    expect(s.shop[s.shop.length - 1]).toBeNull();
    s.mora = 50;
    const id = s.blessing.offer[0];
    s = okState(G.buyBlessing(s, id));
    expect(s.blessing.bought).toContain(id);
    // En esta fase de tienda ya no vuelve a aparecer otra, ni refrescando.
    for (let i = 0; i < 40; i++) {
      s.freeRefreshes = 1;
      s = okState(G.refreshShop(s));
      expect(s.blessing.offer).toHaveLength(0);
    }
  });

  it('Tier 3: la tienda entera ofrece las 5 bendiciones de Tier 3', () => {
    let s = withField(G.newGame(3), [['columbina', 3]]);
    s.blessing.columbinaTier = 3;
    s = untilBlessing(s);
    expect(s.blessing.offer.sort()).toEqual(['cancion', 'festival', 'ninkiggia', 'resplandor', 'revelacion']);
    expect(s.shop.every((x) => x === null)).toBe(true);
  });

  it('no se repiten en la partida', () => {
    let s = withField(G.newGame(3), [['columbina', 1]]);
    s.blessing.columbinaTier = 1;
    s.blessing.bought = ['asamblea', 'vergel', 'devocion', 'kuuhenki', 'animal', 'kuutar', 'kuuvaki'];
    s = untilBlessing(s);
    expect(s.blessing.offer).toEqual(['carmesi']);
  });

  it('Luna Carmesí evita la siguiente derrota', () => {
    const s = withField(G.newGame(3), [['amber', 1]]);
    s.node = 3;
    s.blessing.carmesi = true;
    const r = G.runCombat(s);
    const out = G.resolveNode(s, { ...r, won: false, completion: 0.1 });
    expect(out.lastOutcome?.won).toBe(true);
    expect(out.hp).toBe(100);
    expect(out.blessing.carmesi).toBe(false);
  });

  it('Herencia de la Luna Carmesí: 4★ en Tier 2 a precio de 3 copias', () => {
    let s = withField(G.newGame(3), [['columbina', 2]]);
    s.blessing.offer = ['herencia'];
    s.mora = 50;
    s = okState(G.buyBlessing(s, 'herencia'));
    const slot = s.shop.findIndex((x) => x);
    expect(CHARACTERS.find((c) => c.id === s.shop[slot])!.rarity).toBe(4);
    expect(s.shopTier[slot]).toBe(2);
    expect(G.slotCost(s, slot)).toBe(12);
    s = okState(G.buy(s, slot));
    expect(Object.values(s.units).some((u) => u.tier === 2 && CHARACTERS.find((c) => c.id === u.charId)!.rarity === 4)).toBe(true);
  });

  it('Ofrendas de Kuutar: +5% permanente si ganas', () => {
    let s = withField(G.newGame(3), [['amber', 1]]);
    s.blessing.kuutar = true;
    const r = G.runCombat(s);
    s = G.resolveNode(s, { ...r, won: true });
    expect(s.unitBonus[1]).toBeCloseTo(0.05);
  });
});

describe('Varka y Columbina', () => {
  it('Andrius se queda todo el combate y ataca', () => {
    const r = simulateCombat(
      [{ charId: 'varka', tier: 1, zone: 'on' }],
      encounterFor(10).map((e) => ({ ...e, atk: e.atk * 3 })),
      150,
      2,
    );
    const tok = r.fx.find((e) => e.type === 'token' && e.label === 'Andrius');
    expect(tok).toBeTruthy();
  });

  it('la definitiva de Columbina avisa del bono lunar', () => {
    const r = simulateCombat(
      [
        { charId: 'columbina', tier: 1, zone: 'on' },
        { charId: 'flins', tier: 1, zone: 'on' },
        { charId: 'aino', tier: 1, zone: 'off' },
      ],
      encounterFor(10),
      60,
      1,
    );
    expect(r.events.some((e) => e.text.includes('reacciones lunares'))).toBe(true);
  });
});
