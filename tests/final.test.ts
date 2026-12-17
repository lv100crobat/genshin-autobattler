import { describe, expect, it } from 'vitest';
import { simulateCombat } from '../src/engine/combat';
import { CHARACTERS } from '../src/engine/data';
import { encounterFor } from '../src/engine/enemies';
import * as G from '../src/engine/game';
import type { GameState } from '../src/engine/types';

const NEW = [
  'kazuha',
  'jahoda',
  'mona',
  'skirk',
  'trotamundos',
  'lohen',
  'nicole',
  'sandrone',
  'venti',
  'zhongli',
  'raiden',
  'viajero',
  'furina',
  'arlecchino',
];
const zone = (id: string) => CHARACTERS.find((c) => c.id === id)!.zones[0];
const okState = (r: G.Result) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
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

describe('Etapa final', () => {
  it('el roster tiene los 59 personajes del diseño (más Mavuika 5★)', () => {
    expect(CHARACTERS).toHaveLength(60);
  });

  it('los kits nuevos corren sin errores', () => {
    for (const id of NEW) {
      const r = simulateCombat(
        [
          { charId: 'amber', tier: 1, zone: 'on' },
          { charId: id, tier: 1, zone: zone(id) },
        ],
        encounterFor(9),
        60,
        5,
      );
      expect(r.completion).toBeGreaterThan(0);
    }
  });

  it('el Viajero cambia de elemento y de lazo según la región', () => {
    let s = withField(G.newGame(4), [
      ['viajero', 1],
      ['bennett', 1],
    ]);
    s = okState(G.setViajeroRegion(s, 'natlan'));
    expect(G.currentBonds(s).find((b) => b.def.id === 'natlan')?.count).toBe(2);
    const r = G.runCombat(s);
    expect(r.allyInfo[0].element).toBe('Pyro');
  });

  it('Furina llega tras 5 victorias seguidas con Fontaine 3+', () => {
    let s = withField(G.newGame(4), [
      ['chevreuse', 1],
      ['clorinde', 1],
      ['navia', 1],
    ]);
    for (let i = 0; i < 5; i++) {
      s.phase = 'shop';
      s = G.resolveNode(s, { ...G.runCombat(s), won: true });
    }
    const furina = Object.values(s.units).find((u) => u.charId === 'furina');
    expect(furina?.tier).toBe(2);
  });

  it('Arlecchino llega con Mellizos, no se vende y se va si se rompe el lazo', () => {
    let s = withField(G.newGame(4), [
      ['lynette', 1],
      ['lyney', 1],
    ]);
    s = G.resolveNode(s, G.runCombat(s));
    const arle = Object.values(s.units).find((u) => u.charId === 'arlecchino')!;
    expect(arle).toBeTruthy();
    expect(s.field.find((f) => f.uid === arle.uid)?.zone).toBe('off');
    s.phase = 'shop';
    expect(G.sell(s, arle.uid).ok).toBe(false);
    s = okState(G.sell(s, 2)); // vende a Lyney: se rompe el lazo
    s = G.resolveNode(s, G.runCombat(s));
    expect(Object.values(s.units).some((u) => u.charId === 'arlecchino')).toBe(false);
  });

  it('Profesora: cada 2 combates Skirk y su estudiante ganan el entrenamiento', () => {
    let s = withField(G.newGame(4), [
      ['skirk', 1],
      ['amber', 1],
    ]);
    s = okState(G.setProfesora(s, 2, 'fuerza'));
    s = G.resolveNode(s, G.runCombat(s));
    s.phase = 'shop';
    s = G.resolveNode(s, G.runCombat(s));
    expect(s.unitStats[1]?.atk).toBeCloseTo(0.1);
    expect(s.unitStats[2]?.atk).toBeCloseTo(0.1);
  });

  it('Mecánica: Fagio da Mora según el Tier de Sandrone', () => {
    let s = withField(G.newGame(4), [['sandrone', 2]]);
    s = okState(G.setMecanica(s, 'calculos'));
    const r = G.runCombat(s);
    const out = G.resolveNode(s, r);
    expect(out.log.join(' ') + (out.lastOutcome?.extra ?? []).join(' ')).toContain('Fagio');
  });

  it('pociones: Favonius 2 crea una tras el combate y se arrastra a un personaje', () => {
    let s = withField(G.newGame(4), [
      ['amber', 1],
      ['jean', 1],
    ]);
    s = G.resolveNode(s, G.runCombat(s));
    expect(s.potions).toHaveLength(1);
    s.phase = 'shop';
    s.potions = ['ataque'];
    s = okState(G.usePotion(s, 0, 1));
    expect(s.potionUsed[1]).toBe('ataque');
    s.potions = ['velocidad'];
    expect(G.usePotion(s, 0, 1).ok).toBe(false); // una por personaje y nodo
  });

  it('la Poción Duplicadora solo sirve en Caballeros de Favonius', () => {
    const s = withField(G.newGame(4), [
      ['amber', 1],
      ['kazuha', 1],
    ]);
    s.potions = ['duplicadora'];
    expect(G.usePotion(s, 0, 2).ok).toBe(false);
    const r = okState(G.usePotion(s, 0, 1));
    expect(Object.values(r.units).filter((u) => u.charId === 'amber').length).toBeGreaterThanOrEqual(2);
  });

  it('Lohen ejecuta a enemigos normales con poca vida', () => {
    let found = false;
    for (let seed = 1; seed < 20 && !found; seed++) {
      const r = simulateCombat(
        [{ charId: 'lohen', tier: 1, zone: 'on' }],
        encounterFor(9).map((e) => ({ ...e, hp: e.hp * 4 })),
        120,
        seed,
      );
      found = r.events.some((e) => e.text.includes('ejecución'));
    }
    expect(found).toBe(true);
  });
});

describe('Mavuika 2★ en la tienda', () => {
  it('sale con la frecuencia de un 2★ normal y nunca dos veces', async () => {
    const G = await import('../src/engine/game');
    let seen = 0,
      jean = 0;
    for (let seed = 1; seed <= 400; seed++) {
      let s = G.newGame(seed);
      s.level = 4;
      s.mora = 999;
      for (let k = 0; k < 5; k++) {
        const r = G.refreshShop(s) as any;
        s = r.state ?? r;
        const m = s.shop.filter((x) => x === 'mavuika').length;
        expect(m).toBeLessThanOrEqual(1);
        seen += m;
        jean += s.shop.filter((x) => x === 'jean').length;
      }
    }
    expect(seen).toBeGreaterThan(jean * 0.4);
  });
});

describe('Arrastrar personajes', () => {
  it('ordena, cambia de zona, intercambia y respeta los límites', async () => {
    const G = await import('../src/engine/game');
    let s = G.newGame(3);
    s.level = 2;
    s.nextUid = 200;
    const add = (id: string) => {
      const uid = s.nextUid++;
      s.units[uid] = { uid, charId: id, tier: 1 } as any;
      s.bench.push(uid);
      return uid;
    };
    s.field = [];
    s.bench = [];
    const a = add('amber'),
      j = add('jean'),
      f = add('fischl');
    const ok = (r: any) => {
      if (!r.ok) throw new Error(r.error);
      return r.state;
    };
    s = ok(G.placeUnit(s, a, 'on'));
    s = ok(G.placeUnit(s, j, 'on', a)); // Jean delante de Amber
    expect(s.field.map((x) => x.uid)).toEqual([j, a]);
    expect(G.placeUnit(s, f, 'off').ok).toBe(false); // campo lleno (nivel 2)
    s = ok(G.placeUnit(s, f, 'off', a)); // intercambio con Amber
    expect(s.field.find((x) => x.uid === f)?.zone).toBe('off');
    expect(s.bench).toEqual([a]);
    s = ok(G.placeUnit(s, j, 'bench', a)); // Jean a la banca, delante de Amber
    expect(s.bench).toEqual([j, a]);
  });
});
