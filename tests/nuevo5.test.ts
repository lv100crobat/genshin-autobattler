import { describe, expect, it } from 'vitest';
import * as G from '../src/engine/game';
import { LEY_BY_ID } from '../src/engine/leylines';
import { simulateCombat } from '../src/engine/combat';
import { encounterFor } from '../src/engine/enemies';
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
const advance = (s: GameState, n: number) => {
  for (let i = 0; i < n; i++) {
    s.phase = 'result';
    s = G.nextNode(s);
    for (let g = 0; g < 4 && s.phase === 'ley'; g++) s = ok(G.chooseLey(s, 0));
  }
  return s;
};
const owns = (s: GameState, id: string) => Object.values(s.units).some((u) => u.charId === id);
const addUnit = (s: GameState, id: string, where: 'bench' | 'on' | 'off' = 'bench') => {
  const uid = s.nextUid++;
  s.units[uid] = { uid, charId: id, tier: 1 };
  if (where === 'bench') s.bench.push(uid);
  else s.field.push({ uid, zone: where });
  return uid;
};

describe('nuevo5: reglas', () => {
  it('la banca excedida impide combatir', () => {
    const s = G.newGame(1);
    s.field = [];
    s.bench = [];
    addUnit(s, 'amber', 'on');
    for (let i = 0; i < 11; i++) addUnit(s, i % 2 ? 'jean' : 'fischl');
    s.bench = s.bench.slice(0, 11);
    expect(G.benchOverflow(s)).toBe(1);
    expect(G.canFight(s)).toMatch(/excedida/);
  });

  it('las comisiones de copia se usan sobre un personaje', () => {
    const s = G.newGame(2);
    s.field = [];
    s.bench = [];
    const k = addUnit(s, 'klee', 'on');
    s.commissions = ['normal', 'premium'];
    expect(G.useCommission(s, 0, k).ok).toBe(false); // la normal solo hasta 3★
    const s2 = ok(G.useCommission(s, 1, k));
    expect(Object.values(s2.units).filter((u) => u.charId === 'klee').length).toBe(2);
    expect(s2.commissions).toEqual(['normal']);
  });

  it('lazos nuevos de Kazuha, Trotamundos y Chevreuse; Escoffier solo Off-Field', () => {
    expect(getChar('kazuha').bonds).toContain('inazuma');
    expect(getChar('trotamundos').bonds).toEqual(expect.arrayContaining(['inazuma', 'sumeru']));
    expect(getChar('chevreuse').bonds).not.toContain('errante');
    expect(getChar('escoffier').zones).toEqual(['off']);
  });

  it('las estadísticas muestran los bonos', () => {
    const s = G.newGame(3);
    s.field = [];
    s.bench = [];
    const a = addUnit(s, 'amber', 'on');
    addUnit(s, 'jean', 'on');
    const v = G.unitStatsView(s, a)!;
    expect(v.now.atk).toBeGreaterThanOrEqual(v.base.atk);
    expect(v.base.critRate).toBeCloseTo(0.25);
  });

  it('Nahida: los marcados comparten la Quemadura', () => {
    let burnsWith = 0;
    let burnsWithout = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const enc = encounterFor(10).map((e) => ({ ...e, hp: e.hp * 20 }));
      const count = (team: string[]) =>
        simulateCombat(
          team.map((id) => ({
            charId: id,
            tier: 1,
            zone: id === 'nahida' || id === 'xiangling' ? 'off' : 'on',
          })) as never,
          enc,
          20,
          seed,
        ).fx.filter((e) => e.type === 'status' && e.status === 'burn').length;
      burnsWith += count(['nahida', 'amber', 'xiangling']);
      burnsWithout += count(['collei', 'amber', 'xiangling']);
    }
    expect(burnsWith).toBeGreaterThan(burnsWithout);
  });
});

describe('nuevo5: Líneas Ley', () => {
  it('Visión ofrece 3 raras sin subir la dificultad', () => {
    let s = pick('vision');
    const buff = s.enemyBuff;
    for (let i = 0; i < 5; i++) {
      s.phase = 'result';
      s = G.nextNode(s);
      if (s.leyOffer?.every((o) => o.free)) break;
      if (s.phase === 'ley') s = ok(G.chooseLey(s, 0));
    }
    expect(s.phase).toBe('ley');
    expect(s.leyOffer!.every((o) => o.rarity === 'raro' && o.free)).toBe(true);
    const before = s.enemyBuff;
    s = ok(G.chooseLey(s, 0));
    expect(s.enemyBuff).toBe(before);
    void buff;
  });

  it('Tabla de Alquimia, Cuaderno y Veteranía', () => {
    expect(pick('tablaalquimia').potions.length).toBe(4);
    expect(pick('cuaderno').commissions).toEqual(['normal', 'normal']);
    const v = pick('veterania');
    expect(v.commissions).toContain('premium');
  });

  it('Deserción: el primero no cuenta para los lazos', () => {
    const s = pick('desercion');
    s.field = [];
    s.bench = [];
    addUnit(s, 'amber', 'on');
    addUnit(s, 'jean', 'on');
    expect(G.currentBonds(s).find((b) => b.def.id === 'mondstadt')?.count ?? 0).toBe(1);
  });

  it('Cocina: Xiangling y Escoffier no ocupan espacio', () => {
    const s = pick('cocina');
    s.field = Object.values(s.units)
      .filter((u) => u.charId === 'xiangling' || u.charId === 'escoffier')
      .map((u) => ({ uid: u.uid, zone: 'off' as const }));
    expect(G.fieldUsed(s)).toBe(0);
  });

  it('Irminsul: otra elección enseguida, una de cada rareza y se refresca 3 veces', () => {
    let s = pick('irminsul');
    expect(s.phase).toBe('ley');
    expect(s.leyOffer!.map((o) => o.rarity).sort()).toEqual(['comun', 'legendario', 'raro']);
    for (let i = 0; i < 3; i++) s = ok(G.refreshLey(s));
    expect(G.refreshLey(s).ok).toBe(false);
  });

  it('"Lock-In": a las 7 refrescadas salen 5★', () => {
    let s = pick('lockin');
    s.mora = 100;
    s.freeRefreshes = 10;
    for (let i = 0; i < 7; i++) s = ok(G.refreshShop(s));
    expect(s.shop.filter(Boolean).every((id) => getChar(id!).rarity === 5)).toBe(true);
  });

  it('Tour de Nod Krai y Segunda Oportunidad', () => {
    let s = pick('tour');
    expect(owns(s, 'linnea')).toBe(true);
    s = advance(s, 1);
    expect(owns(s, 'aino')).toBe(true);
    const t = pick('segunda');
    t.hp = 1;
    const r = G.runCombat(t);
    const res = G.resolveNode(t, { ...r, won: false, completion: 0 });
    expect(res.phase).not.toBe('gameover');
  });
});

describe('nuevo5: ajustes', () => {
  it('Aranyaka usa las rarezas del nivel', () => {
    const s = pick('aranyaka');
    expect(s.level).toBe(1);
    for (const id of s.shop) if (id) expect(getChar(id).rarity).toBe(1);
  });
  it('Arte Samurái solo a Kazuha y Ayaka; Estatua es rara', () => {
    const s = pick('samurai');
    s.field = Object.values(s.units).map((u) => ({ uid: u.uid, zone: 'on' as const }));
    const amber = addUnit(s, 'amber', 'on');
    const kaz = Object.values(s.units).find((u) => u.charId === 'kazuha')!.uid;
    expect(G.unitStatsView(s, kaz)!.now.critRate).toBeCloseTo(0.5);
    expect(G.unitStatsView(s, amber)!.now.critRate).toBeCloseTo(0.25);
    expect(LEY_BY_ID.estatua.rarity).toBe('raro');
  });
});

describe('bugs', () => {
  it('Cocina: Xiangling y Escoffier entran con el campo lleno', () => {
    let s = pick('cocina');
    s.field = [];
    const a = addUnit(s, 'amber', 'on');
    void a;
    const xs = Object.values(s.units).filter((u) => u.charId === 'xiangling' || u.charId === 'escoffier');
    expect(G.fieldUsed(s)).toBe(G.fieldCapacity(s));
    for (const u of xs) s = ok(G.moveToField(s, u.uid, 'off'));
    expect(s.field.length).toBe(3);
    // también arrastrando
    let t = pick('cocina');
    t.field = [];
    addUnit(t, 'amber', 'on');
    const x = Object.values(t.units).find((u) => u.charId === 'xiangling')!.uid;
    t = ok(G.placeUnit(t, x, 'off'));
    expect(t.field.length).toBe(2);
  });
  it('Mavuika en combate muestra sus estrellas actuales', () => {
    const s = G.newGame(4);
    s.field = [];
    s.bench = [];
    const m = addUnit(s, 'mavuika', 'on');
    s.units[m].stars = 3;
    const r = G.runCombat(s);
    expect(r.allyInfo[0].stars).toBe(3);
  });
});

describe('ajustes finales', () => {
  it('Gremio: el bono llega al completar misiones y solo a sus miembros', () => {
    const s = G.newGame(8);
    s.field = [];
    s.bench = [];
    const fi = addUnit(s, 'fischl', 'on');
    const am = addUnit(s, 'amber', 'on');
    expect(G.guildStatBonus(s)).toBeNull();
    s.guild.done = ['g_racha'];
    expect(G.guildStatBonus(s)!.atk).toBeCloseTo(0.1);
    const f = G.unitStatsView(s, fi)!;
    const a = G.unitStatsView(s, am)!;
    const fBase = { ...s, guild: { ...s.guild, done: [] } };
    expect(f.now.atk).toBeGreaterThan(G.unitStatsView(fBase, fi)!.now.atk);
    expect(a.now.atk).toBe(G.unitStatsView(fBase, am)!.now.atk);
  });
  it('Nefer convierte el Florecimiento en Florecimiento-Lunar', () => {
    let lunar = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const enc = encounterFor(10).map((e) => ({ ...e, hp: e.hp * 10 }));
      const r = simulateCombat([{ charId: 'nefer', tier: 1, zone: 'on' }, { charId: 'yelan', tier: 1, zone: 'off' }] as never, enc, 20, seed);
      lunar += r.fx.filter((e) => e.type === 'react' && e.name === 'Florecimiento-Lunar').length;
    }
    expect(lunar).toBeGreaterThan(0);
  });
  it('Lohen tiene 100 de ataque base y hay Medalla de Sumeru', () => {
    expect(getChar('lohen').baseAtk).toBe(100);
    const s = pick('medalla_sumeru');
    expect(s.medals).toContain('sumeru');
    expect(owns(s, 'cyno')).toBe(true);
  });
});
