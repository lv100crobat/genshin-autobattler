// Medallas en estilo Constelación: aro plateado, fondo índigo,
// una constelación propia de cada medalla y el símbolo de su elemento.

const GLYPH: Record<string, { color: string; d: string }> = {
  // Gota (Hydro)
  drop: { color: '#6fd3ff', d: 'M50 30 C58 42 62 49 62 55 A12 12 0 0 1 38 55 C38 49 42 42 50 30 Z' },
  // Rombo (Geo)
  diamond: { color: '#ffd98a', d: 'M50 32 L64 50 L50 68 L36 50 Z' },
  // Rayo (Electro)
  bolt: { color: '#c9a6ff', d: 'M54 30 L38 54 L49 54 L44 70 L62 45 L51 45 Z' },
  // Hoja (Dendro)
  leaf: { color: '#8fd36a', d: 'M36 64 C36 44 48 34 64 34 C64 52 54 64 36 64 Z M38 62 L58 40' },
  // Llama (Pyro)
  flame: { color: '#ff9a5a', d: 'M50 30 C58 40 64 46 60 58 C58 64 54 68 50 68 C46 68 41 64 40 58 C38 50 44 46 46 40 C48 46 50 47 51 45 C53 41 52 35 50 30 Z' },
  // Remolino (Anemo)
  swirl: { color: '#9fe0d0', d: 'M36 50 C36 40 46 34 54 38 C62 42 60 54 52 54 C46 54 46 46 51 46' },
  // Copo (Cryo)
  flake: { color: '#bfe8ff', d: 'M50 32 V68 M34 41 L66 59 M34 59 L66 41' },
  // Estrella (otros)
  star: { color: '#eef0ff', d: 'M50 32 L55 45 L68 45 L57 53 L61 66 L50 58 L39 66 L43 53 L32 45 L45 45 Z' },
};

const MEDAL_GLYPH: Record<string, keyof typeof GLYPH> = {
  mondstadt: 'swirl',
  favonius: 'swirl',
  liyue: 'diamond',
  inazuma: 'bolt',
  sumeru: 'leaf',
  fontaine: 'drop',
  natlan: 'flame',
  nodkrai: 'flake',
  errante: 'star',
  gremio: 'star',
};

/** Puntos de la constelación, fijos para cada medalla. */
function constellation(id: string): [number, number][] {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => {
    h = (h * 1103515245 + 12345) >>> 0;
    return (h >>> 8) / 0xffffff;
  };
  const n = 5;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.8;
    const r = 27 + rnd() * 8;
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
  }
  return pts;
}

export function MedalIcon({ id, size = 48, locked = false, glow = false }: { id: string; size?: number; locked?: boolean; glow?: boolean }) {
  const g = GLYPH[MEDAL_GLYPH[id] ?? 'star'];
  const pts = constellation(id);
  const uid = `m-${id}-${size}-${locked ? 'l' : 'u'}`;
  const isLine = MEDAL_GLYPH[id] === 'swirl' || MEDAL_GLYPH[id] === 'flake';
  return (
    <svg
      className={`medal-icon${glow && !locked ? ' big' : ''}`}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={locked ? 'Medalla bloqueada' : `Medalla ${id}`}
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor={locked ? '#2a2f52' : '#3b4a9a'} />
          <stop offset="1" stopColor="#121634" />
        </radialGradient>
        <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={locked ? '#6a7096' : '#eef2ff'} />
          <stop offset="1" stopColor={locked ? '#3a3f60' : '#7c88c4'} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill={`url(#${uid}-rim)`} />
      <circle cx="50" cy="50" r="42" fill={`url(#${uid}-bg)`} />
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={locked ? '#555b85' : '#a9b8ff'} strokeWidth="1" opacity="0.8" />
      {!locked && pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 0 ? 2.6 : 1.8} fill="#ffffff" />)}
      {!locked && (
        <path
          d={g.d}
          fill={isLine ? 'none' : g.color}
          stroke={isLine ? g.color : 'none'}
          strokeWidth={isLine ? 4 : 0}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.95"
        />
      )}
      {locked && (
        <text x="50" y="58" textAnchor="middle" fontSize="24" fill="#6a7096" fontFamily="serif">
          ?
        </text>
      )}
    </svg>
  );
}
