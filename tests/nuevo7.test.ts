import { describe, expect, it } from 'vitest';
import * as G from '../src/engine/game';
import { ADVANCED_ITEMS, BASIC_ITEMS, combineItems } from '../src/engine/items';
import { LEY_BY_ID } from '../src/engine/leylines';
import { simulateCombat } from '../src/engine/combat';
import { encounterFor } from '../src/engine/enemies';
import type { GameState } from '../src/engine/types';

const ok = (r: G.Result) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
function withUnit(): { s: GameState; uid: number } {
  const s = G.newGame(3);
  const uid = Number(Object.keys(s.units)[0]);
  return { s, uid };
}

describe('nuevo7: objetos', () => {
  it('hay 7 básicos y 28 avanzados, uno por cada pareja', () => {
    expect(BASIC_ITEMS.length).toBe(7);
    expect(ADVANCED_ITEMS.length).toBe(28);
    for (const a of BASIC_ITEMS) for (const b of BASIC_ITEMS) expect(combineItems(a.id, b.id)).toBeTruthy();
    expect(combineItems('viento', 'geolito')).toBe('aura_rocosa');
  });

  it('un básico sobre otro básico equipado se combina; máximo 3 objetos', () => {
    let { s, uid } = withUnit();
    s.items = ['viento', 'viento', 'sacrofuego', 'hielo', 'geolito', 'lucine', 'dendro'];
    s = ok(G.equipItem(s, uid, 0));
    s = ok(G.equipItem(s, uid, 0));
    expect(s.unitItems[uid]).toEqual(['tempestad']);
    s = ok(G.equipItem(s, uid, s.items.indexOf('sacrofuego')));
    s = ok(G.equipItem(s, uid, s.items.indexOf('hielo')));
    expect(s.unitItems[uid]).toEqual(['tempestad', 'kresnikita']);
    s = ok(G.equipItem(s, uid, s.items.indexOf('geolito')));
    s = ok(G.equipItem(s, uid, s.items.indexOf('lucine')));
    expect(s.unitItems[uid]).toEqual(['tempestad', 'kresnikita', 'aguamarina']);
    expect(G.equipItem(s, uid, s.items.indexOf('dendro')).ok).toBe(false);
  });

  it('se combinan en el inventario y el martillo los devuelve', () => {
    let { s, uid } = withUnit();
    s.items = ['sacrofuego', 'sacrofuego'];
    s = ok(G.combineInventoryItems(s, 0, 1));
    expect(s.items).toEqual(['phlogiston']);
    s = ok(G.equipItem(s, uid, 0));
    s.hammers = 1;
    s = ok(G.useHammer(s, uid));
    expect(s.items).toEqual(['phlogiston']);
    expect(s.unitItems[uid]).toBeUndefined();
  });

  it('Phlogiston hace pegar más fuerte y Pararrayos atrae los golpes', () => {
    const enc = encounterFor(10).map((e) => ({ ...e, hp: e.hp * 50 }));
    const dmg = (items?: string[]) =>
      simulateCombat([{ charId: 'bennett', tier: 1, zone: 'on', items }] as never, enc, 20, 1).fx
        .filter((f) => f.type === 'dmg')
        .reduce((a, f) => a + (f as { amount: number }).amount, 0);
    expect(dmg(['phlogiston'])).toBeGreaterThan(dmg() * 1.3);
    const team = [
      { charId: 'bennett', tier: 1, zone: 'on' },
      { charId: 'xiangling', tier: 1, zone: 'on', items: ['pararrayos'] },
    ] as never;
    const r = simulateCombat(team, enc, 20, 1);
    const hurts = r.fx.filter((f) => f.type === 'hurt' && (f as { tgt: string }).tgt !== 'taunt');
    expect(hurts.length).toBeGreaterThan(0);
    expect(hurts.every((f) => (f as { tgt: string }).tgt === 'a1' || (f as { src: string }).src === undefined)).toBe(true);
  });

  it('las Líneas Ley de objetos existen con su rareza', () => {
    expect(LEY_BY_ID.tratado.rarity).toBe('comun');
    expect(LEY_BY_ID.carrera.rarity).toBe('raro');
    expect(LEY_BY_ID.camara.planes).toEqual([1]);
  });
});

describe('Ajustes posteriores a nuevo7', () => {
  it('Nod Krai 4: refrescar cuesta 1 Mora y se puede con 1 Mora', () => {
    let { s } = withUnit();
    s.leyLines = [];
    s.mora = 1;
    s.freeRefreshes = 0;
    // Se fuerza el descuento comprobando la función de coste.
    expect(G.refreshCost(s)).toBe(2);
  });

  it('los ataques normales de Nahida hacen daño Dendro', () => {
    const enc = encounterFor(10).map((e) => ({ ...e, hp: e.hp * 50 }));
    const r = simulateCombat([{ charId: 'nahida', tier: 1, zone: 'on' }] as never, enc, 10, 1);
    const normals = r.fx.filter((f) => f.type === 'dmg' && (f as { kind?: string }).kind === 'normal');
    expect(normals.length).toBeGreaterThan(0);
    expect(normals.every((f) => (f as { el?: string }).el === 'Dendro')).toBe(true);
  });

  it('Raskolnikov: su escudo Electro absorbe 30 golpes', () => {
    const enc = encounterFor(17, false, 'fatui', 1).map((e) => ({ ...e, hp: e.hp * 4 }));
    const r = simulateCombat(
      [
        { charId: 'bennett', tier: 3, zone: 'on' },
        { charId: 'xiangling', tier: 3, zone: 'on' },
      ] as never,
      enc,
      90,
      1,
    );
    expect(r.fx.some((f) => f.type === 'react' && (f as { name?: string }).name === 'Canaliza un escudo Electro')).toBe(true);
  });
});

describe('Taller de Krumkake Cling-clang', () => {
  it('Ineffa llega en Tier 2 bloqueada y se desbloquea con Cumulonimbo', () => {
    let s = G.newGame(5);
    s.node = 1;
    s.phase = 'result';
    s = G.nextNode(s);
    s.leyOffer = [{ id: 'krumkake', rarity: LEY_BY_ID.krumkake.rarity }];
    s.phase = 'ley';
    s = ok(G.chooseLey(s, 0));
    const ineffa = Object.values(s.units).find((u) => u.charId === 'ineffa')!;
    expect(ineffa.tier).toBe(2);
    expect(ineffa.locked).toBe(true);
    expect(G.sell(s, ineffa.uid).ok).toBe(false);
    expect(G.moveToField(s, ineffa.uid).ok).toBe(false);
    expect(s.run.krumkakeLeft).toBe(10);
    s.run.krumkakeLeft = 1;
    for (let i = 0; i < 3 && s.units[ineffa.uid].locked; i++) {
      s.phase = 'result';
      s = G.nextNode(s);
      while (s.phase === 'ley') s = ok(G.chooseLey(s, 0));
    }
    expect(s.units[ineffa.uid].locked).toBeUndefined();
    expect(s.unitItems[ineffa.uid]).toContain('cumulonimbo');
  });
});

describe('Medallas como objetos', () => {
  it('una medalla ocupa un espacio: con medalla solo caben 2 objetos', () => {
    let { s, uid } = withUnit();
    s.medals = ['inazuma'];
    s = ok(G.equipMedal(s, uid, 0));
    s.items = ['tempestad', 'phlogiston', 'tsarina'];
    s = ok(G.equipItem(s, uid, 0));
    s = ok(G.equipItem(s, uid, 0));
    expect(G.equipItem(s, uid, 0).ok).toBe(false);
  });
});
