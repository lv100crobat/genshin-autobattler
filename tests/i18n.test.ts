import { describe, expect, it } from 'vitest';
import { EN } from '../src/ui/i18n-en';

describe('Traducción al inglés', () => {
  it('todos los textos de la interfaz tienen traducción', () => {
    const missing: string[] = [];
    const files = import.meta.glob('../src/ui/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    expect(Object.keys(files).length).toBeGreaterThan(4);
    for (const [f, src] of Object.entries(files)) {
      for (const m of src.matchAll(/(?<![\w.])tr\(\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g)) {
        const lit = m[1];
        const key = lit[0] === '"' ? JSON.parse(lit) : lit.slice(1, -1).replace(/\\'/g, "'");
        if (!(key in EN)) missing.push(`${f}: ${key}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('las traducciones conservan los huecos {0}, {1}…', () => {
    for (const [es, en] of Object.entries(EN)) {
      const holes = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join();
      expect(holes(en), es).toBe(holes(es));
    }
  });
});
