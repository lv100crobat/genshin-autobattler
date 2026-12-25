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

describe('Traducción de personajes y lazos', () => {
  it('cada personaje tiene sus textos en inglés', async () => {
    const { CHARACTERS } = await import('../src/engine/data');
    const { EN_CHARS } = await import('../src/ui/i18n-data');
    const missing: string[] = [];
    for (const c of CHARACTERS) {
      const tx = EN_CHARS[c.id];
      if (!tx) missing.push(c.id);
      else for (const f of ['skill', 'burst', 'passive'] as const) if (c.kit[f] && !tx[f]) missing.push(`${c.id}.${f}`);
    }
    expect(missing).toEqual([]);
  });

  it('cada lazo tiene nombre y niveles en inglés', async () => {
    const { BONDS } = await import('../src/engine/bonds');
    const { EN_BONDS } = await import('../src/ui/i18n-data');
    for (const b of BONDS) {
      const tx = EN_BONDS[b.id];
      expect(tx, b.id).toBeDefined();
      if (b.id !== 'adeptus') expect(tx.tiers?.length, b.id).toBe(b.tiers.length);
      expect(!!tx.note, b.id).toBe(!!b.note);
    }
  });
});

describe('Traducción de Líneas Ley, bendiciones y objetos', () => {
  it('todo tiene su texto en inglés', async () => {
    const LL = await import('../src/engine/leylines');
    const { BLESSINGS } = await import('../src/engine/blessings');
    const G = await import('../src/engine/game');
    const D = await import('../src/ui/i18n-data');
    const missing: string[] = [];
    for (const l of LL.LEY_LINES) if (!D.EN_LEY[l.id]) missing.push(`ley ${l.id}`);
    for (const b of BLESSINGS) if (!D.EN_BLESSINGS[b.id]) missing.push(`bendición ${b.id}`);
    for (const m of LL.GUILD_MISSIONS) if (!D.EN_MISSIONS[m.id]) missing.push(`misión ${m.id}`);
    const same = (name: string, a: Record<string, string>, b: Record<string, string>) => {
      for (const k of Object.keys(a)) if (!b[k]) missing.push(`${name} ${k}`);
    };
    same('rareza', LL.LEY_RARITY_LABEL, D.EN_LEY_RARITY);
    same('medalla', LL.MEDAL_NAME, D.EN_MEDAL_NAME);
    same('recompensa', LL.GUILD_REWARD_TEXT, D.EN_GUILD_REWARDS);
    same('poción', G.POTION_NAME, D.EN_POTIONS);
    same('entrenamiento', G.TRAININGS, D.EN_TRAININGS);
    same('asignatura', G.SUBJECTS, D.EN_SUBJECTS);
    expect(D.EN_SUMERU_GRADES.length).toBe(G.SUMERU_GRADES.length);
    expect(missing).toEqual([]);
  });
});

describe('Traducción del motor y del combate', () => {
  it('cada texto del motor tiene su versión en inglés', async () => {
    const { EN_ENGINE } = await import('../src/ui/i18n-data');
    const files = import.meta.glob('../src/engine/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    const missing: string[] = [];
    for (const [f, src] of Object.entries(files))
      for (const m of src.matchAll(/(?<![\w.])tx\(\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g)) {
        const lit = m[1];
        const key = lit[0] === '"' ? JSON.parse(lit) : lit.slice(1, -1).replace(/\\'/g, "'");
        if (!(key in EN_ENGINE)) missing.push(`${f}: ${key}`);
      }
    expect(missing).toEqual([]);
  });

  it('los nombres flotantes del combate y las fichas tienen traducción', async () => {
    const { EN_COMBAT } = await import('../src/ui/i18n-data');
    const files = import.meta.glob(['../src/engine/combat.ts', '../src/engine/kits.ts'], { query: '?raw', import: 'default', eager: true }) as Record<
      string,
      string
    >;
    const missing: string[] = [];
    for (const src of Object.values(files)) {
      const pats = [/say\(\w+, '([^'$]+)'/g, /\.(?:token|taunt)\(\w+, '([^']+)'/g, /type: 'react',[^}]*?name: '([^']+)'/gs, /lunarHit\([^;]*?, '([^']+)'\)/g];
      for (const p of pats) for (const m of src.matchAll(p)) if (!(m[1] in EN_COMBAT)) missing.push(m[1]);
      const reactions = src.match(/REACTION_NAMES: Record<string, string> = \{([^}]*)\}/);
      if (reactions) for (const m of reactions[1].matchAll(/: '([^']+)'/g)) if (!(m[1] in EN_COMBAT)) missing.push(m[1]);
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  it('enemigos y tribus tienen nombre y descripción en inglés', async () => {
    const { EN_ENEMIES, EN_TRIBES } = await import('../src/ui/i18n-data');
    const { TRIBE_ENEMIES, TRIBES } = await import('../src/engine/enemies');
    expect(Object.keys(TRIBE_ENEMIES).filter((k) => !EN_ENEMIES[k])).toEqual([]);
    expect(TRIBES.map((t) => t.id).filter((k) => !EN_TRIBES[k])).toEqual([]);
  });
});

describe('Traducción de objetos', () => {
  it('cada objeto tiene nombre en inglés', async () => {
    const { ITEMS } = await import('../src/engine/items');
    const { EN_ITEMS } = await import('../src/ui/i18n-data');
    expect(ITEMS.map((i) => i.id).filter((id) => !EN_ITEMS[id])).toEqual([]);
  });
});
