import { describe, expect, it } from 'vitest';
import * as G from '../src/engine/game';
import { LEY_NODES } from '../src/engine/leylines';
import type { GameState } from '../src/engine/types';

const okState = (r: G.Result) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};

function toNode(target: number): GameState {
  let s = G.newGame(42);
  while (s.node < target - 1) {
    s.phase = 'result';
    s = G.nextNode(s);
    if (s.phase === 'ley') s = okState(G.chooseLey(s, 0));
  }
  s.phase = 'result';
  return s;
}

describe('Líneas Ley', () => {
  it('ofrece 3 opciones al iniciar 1-3, 2-2 y 3-2', () => {
    expect(LEY_NODES).toEqual([2, 7, 13]);
    const s = G.nextNode(toNode(2));
    expect(s.node).toBe(2);
    expect(s.phase).toBe('ley');
    expect(s.leyOffer).toHaveLength(3);
    expect(new Set(s.leyOffer!.map((o) => o.rarity)).size).toBe(1);
  });

  it('las 3 opciones siempre comparten rareza', () => {
    for (let seed = 1; seed < 60; seed++) {
      let s = G.newGame(seed);
      s.node = 1;
      s.phase = 'result';
      s = G.nextNode(s);
      expect(new Set(s.leyOffer!.map((o) => o.rarity)).size).toBe(1);
    }
  });

  it('las raras y legendarias suben a los enemigos', () => {
    const s = G.nextNode(toNode(2));
    s.leyOffer = [{ id: 'llamas', rarity: 'raro' }, { id: 'promocion', rarity: 'legendario' }, { id: 'sabiduria', rarity: 'comun' }];
    const a = okState(G.chooseLey(s, 0));
    expect(a.enemyBuff).toBeCloseTo(0.1);
    const b = okState(G.chooseLey(s, 1));
    expect(b.enemyBuff).toBeCloseTo(0.2);
    expect(Object.values(b.units).some((u) => u.tier === 3)).toBe(true);
    const c = okState(G.chooseLey(s, 2));
    expect(c.enemyBuff).toBe(0);
    expect(c.phase).toBe('shop');
  });

  it('una medalla da su lazo y el martillo la quita', () => {
    const s = G.nextNode(toNode(2));
    s.leyOffer = [{ id: 'medalla_liyue', rarity: 'raro' }];
    let st = okState(G.chooseLey(s, 0));
    expect(st.medals).toEqual(['liyue']);
    const amberUid = Number(Object.keys(st.units).find((k) => st.units[Number(k)].charId !== 'xiangling'));
    st.units[amberUid].charId = 'amber';
    if (!st.field.some((f) => f.uid === amberUid)) st.field = [{ uid: amberUid, zone: 'on' }];
    st = okState(G.equipMedal(st, amberUid, 0));
    expect(G.unitBonds(st, amberUid)).toContain('liyue');
    expect(G.useHammer(st, amberUid).ok).toBe(false); // sin martillos
    st.hammers = 1;
    st = okState(G.useHammer(st, amberUid));
    expect(st.medals).toEqual(['liyue']);
    expect(st.hammers).toBe(0);
  });

  it('Pacto de Sangre: la experiencia cuesta 8 de vida', () => {
    const s = G.newGame(3);
    s.leyLines.push('pacto');
    const mora = s.mora;
    const r = okState(G.buyXp(s));
    expect(r.hp).toBe(92);
    expect(r.mora).toBe(mora);
  });

  it('Banco del Norte quita el interés', () => {
    const s = G.newGame(3);
    s.mora = 50;
    expect(G.interestFor(s)).toBe(3);
    s.leyLines.push('banco');
    expect(G.interestFor(s)).toBe(0);
    s.leyLines = ['ganancias'];
    expect(G.interestFor(s)).toBe(5);
  });
});

describe('Misiones del Gremio', () => {
  it('una sola misión por escalón: al elegirla, las otras desaparecen', () => {
    let s = G.newGame(9);
    const uid = s.field[0].uid;
    s.units[uid].charId = 'fischl';
    expect(G.guildLevel(s)).toBe(0);
    expect(G.availableMissions(s).map((m) => m.id)).toEqual(['g_racha', 'g_norefresh', 'g_xp12']);
    s = okState(G.acceptMission(s, 'g_xp12'));
    expect(G.availableMissions(s)).toHaveLength(0);
    expect(G.acceptMission(s, 'g_racha').ok).toBe(false);
    s.mora = 20;
    s = okState(G.buyXp(s));
    s = okState(G.buyXp(s));
    expect(s.guild.done).not.toContain('g_xp12');
    const before = s.mora;
    s = okState(G.buyXp(s));
    expect(s.guild.done).toContain('g_xp12');
    expect(s.mora).toBe(before - 4 + 5);
    // Completada: las otras dos del escalón 1 siguen sin aparecer.
    expect(G.availableMissions(s)).toHaveLength(0);
  });

  it('al subir de escalón aparecen las misiones del nuevo escalón', () => {
    let s = G.newGame(9);
    s.units[s.field[0].uid].charId = 'fischl';
    s = okState(G.acceptMission(s, 'g_racha'));
    s.medals = ['gremio'];
    s.level = 2;
    const amber = Object.keys(s.units).length + 100;
    s.units[amber] = { uid: amber, charId: 'amber', tier: 1 };
    s.field.push({ uid: amber, zone: 'on' });
    s = okState(G.equipMedal(s, amber, 0));
    expect(G.guildLevel(s)).toBe(1);
    expect(G.availableMissions(s).map((m) => m.tier)).toEqual([1, 1, 1]);
  });
});
