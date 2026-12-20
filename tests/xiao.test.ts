import { describe, expect, it } from 'vitest';
import { simulateCombat } from '../src/engine/combat';
import { encounterFor } from '../src/engine/enemies';

describe('Xiao', () => {
  const enc = encounterFor(10).map((e) => ({ ...e, hp: e.hp * 30 }));
  const team = [{ charId: 'xiao', tier: 1, zone: 'on' }] as never;

  it('su definitiva se repite cada 20 s', () => {
    const r = simulateCombat(team, enc, 60, 3);
    const bursts = r.fx.filter((f) => f.type === 'cast' && (f as { ability?: string }).ability === 'burst').length;
    expect(bursts).toBeGreaterThanOrEqual(2);
  });

  it('el bono Adeptus le da evasión', () => {
    const count = (choice: string | null) => {
      let n = 0;
      for (let seed = 1; seed <= 5; seed++)
        n += simulateCombat(team, enc, 40, seed, choice).fx.filter((f) => f.type === 'react' && (f as { name?: string }).name === 'Evasión').length;
      return n;
    };
    expect(count(null)).toBe(0);
    expect(count('xiao')).toBeGreaterThan(0);
  });
});
