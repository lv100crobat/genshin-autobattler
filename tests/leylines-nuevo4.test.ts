import { describe, expect, it } from 'vitest';
import * as G from '../src/engine/game';
import { LEY_BY_ID } from '../src/engine/leylines';
import { buildTeam } from '../src/engine/combat';
import type { GameState } from '../src/engine/types';

const okState = (r: G.Result) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};

/** Partida en la elección de Líneas Ley del nodo 2 con la línea dada como única opción. */
function pick(id: string, seed = 7): GameState {
  let s = G.newGame(seed);
  s.node = 1;
  s.phase = 'result';
  s = G.nextNode(s);
  s.leyOffer = [{ id, rarity: LEY_BY_ID[id].rarity }];
  s.phase = 'ley';
  return okState(G.chooseLey(s, 0));
}
const advance = (s: GameState, n: number) => {
  for (let i = 0; i < n; i++) {
    s.phase = 'result';
    s = G.nextNode(s);
    if (s.phase === 'ley') s = okState(G.chooseLey(s, 0));
  }
  return s;
};
const owns = (s: GameState, id: string) => Object.values(s.units).some((u) => u.charId === id);

describe('Líneas Ley nuevas (nuevo4)', () => {
  it('solo salen en sus Planos', () => {
    for (let seed = 1; seed < 80; seed++) {
      let s = G.newGame(seed);
      s.node = 12;
      s.phase = 'result';
      s = G.nextNode(s);
      for (const o of s.leyOffer ?? []) expect(LEY_BY_ID[o.id].planes?.includes(3) ?? true).toBe(true);
    }
  });

  it('Modo Fácil quita un nodo de Locura al llegar al Plano 2', () => {
    let s = pick('modofacil');
    const before = s.madness.length;
    s = advance(s, 6 - s.node);
    expect(s.node).toBe(6);
    expect(s.madness.length).toBe(before - 1);
  });

  it('Doble Hogar da a Bennett y lo suma a Mondstadt', () => {
    const s = pick('doblehogar');
    const uid = Number(Object.keys(s.units).find((k) => s.units[+k].charId === 'bennett'));
    expect(G.unitExtraBonds(s, uid)).toContain('mondstadt');
  });

  it('Xavier da un personaje de Fontaine cada 4 nodos', () => {
    let s = pick('xavier');
    const count = (st: GameState) => Object.keys(st.units).length;
    const before = count(s);
    s = advance(s, 4);
    expect(count(s)).toBeGreaterThan(before);
  });

  it('medallas nuevas', () => {
    const s = pick('medalla_natlan');
    expect(s.medals).toContain('natlan');
    expect(owns(s, 'xilonen')).toBe(true);
  });

  it('Refuerzos Poderosos: el próximo 4★ llega en Tier 2', () => {
    let s = pick('refuerzos');
    expect(s.run.refuerzos).toBe(true);
    s.shop[0] = 'klee';
    s.mora = 50;
    s = okState(G.buy(s, 0));
    expect(Object.values(s.units).find((u) => u.charId === 'klee')?.tier).toBe(2);
    expect(s.run.refuerzos).toBe(false);
  });

  it('Taller de Krumkake construye a Ineffa', () => {
    let s = pick('krumkake');
    expect(owns(s, 'aino')).toBe(true);
    s = advance(s, 8);
    expect(owns(s, 'ineffa')).toBe(true);
  });

  it('Trueque Básico: 4 espacios y sin lazos de región ni facción', () => {
    const s = pick('trueque');
    expect(G.fieldCapacity(s)).toBe(4);
    const { stats } = buildTeam(
      [
        { charId: 'amber', tier: 1, zone: 'on' },
        { charId: 'jean', tier: 1, zone: 'on' },
      ],
      null,
      { trueque: true },
    );
    const normal = buildTeam(
      [
        { charId: 'amber', tier: 1, zone: 'on' },
        { charId: 'jean', tier: 1, zone: 'on' },
      ],
      null,
      {},
    );
    expect(stats[0].atk).toBeLessThanOrEqual(normal.stats[0].atk);
    expect(
      G.currentBonds(s).every(
        (b) =>
          b.level === -1 || ['boreas', 'gang', 'iudex', 'crecimiento', 'trilunar', 'red', 'viajero', 'mascarada', 'profesora', 'mecanica'].includes(b.def.id),
      ),
    ).toBe(true);
  });

  it('Algoritmo de Existencia: Sandrone y luego Columbina', () => {
    let s = pick('algoritmo');
    expect(owns(s, 'sandrone')).toBe(true);
    s = advance(s, 2);
    expect(owns(s, 'columbina')).toBe(true);
  });

  it('Decreto Sakoku sube el ataque de un equipo de Inazuma', () => {
    const team = [
      { charId: 'yoimiya', tier: 1 as const, zone: 'on' as const },
      { charId: 'kirara', tier: 1 as const, zone: 'on' as const },
    ];
    const a = buildTeam(team, null, { sakoku: true }).stats[0].atk;
    const b = buildTeam(team, null, {}).stats[0].atk;
    expect(a).toBeGreaterThan(b);
  });
});

describe('Restricciones de Plano', () => {
  it('en el Plano 3 no salen las líneas de los Planos 1 y 2', () => {
    const early = [
      'riqueza',
      'largoplazo',
      'reclutamiento',
      'apuestas',
      'chuychu',
      'inversioneco',
      'reclutamiento2',
      'ingresos',
      'erudicion',
      'alquimia',
      'pacto',
      'banco',
      'promocion',
    ];
    for (let seed = 1; seed < 150; seed++) {
      let s = G.newGame(seed);
      s.node = 12;
      s.phase = 'result';
      s = G.nextNode(s);
      expect(s.leyOffer).toHaveLength(3);
      for (const o of s.leyOffer!) expect(early).not.toContain(o.id);
    }
  });
});
