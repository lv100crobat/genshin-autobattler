// Propuesta de ilustraciones para los objetos (SVG propio, aún no usado en el juego).
// Cada básico tiene un motivo y un color; un avanzado combina los motivos de su receta
// dentro de un marco dorado.
import { ITEM_BY_ID } from '../engine/items';

interface Motif {
  color: [string, string];
  /** Dibujo en una caja de 100×100 centrada en (50, 50). */
  draw: (fill: string) => JSX.Element;
}

const MOTIF: Record<string, Motif> = {
  // Vientos de la Libertad: pluma con ráfagas.
  viento: {
    color: ['#c9fff0', '#2bb39a'],
    draw: (f) => (
      <g>
        <path d="M30 74 C38 52 52 32 74 24 C70 44 58 62 36 72 Z" fill={f} />
        <path d="M33 72 L66 32" stroke="#ffffffcc" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 46 C30 40 42 42 46 48 M24 58 C34 54 44 56 48 60" stroke="#ffffffb0" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  // Geolitos: montón de rocas.
  geolito: {
    color: ['#fff0b8', '#b07a22'],
    draw: (f) => (
      <g>
        <path d="M14 78 C14 66 22 58 34 58 C44 58 50 66 50 78 Z" fill={f} />
        <path d="M46 78 C46 62 56 52 70 52 C82 52 88 62 88 78 Z" fill={f} />
        <path d="M30 60 C28 44 38 32 52 32 C66 32 72 44 70 56 C62 54 54 58 50 66 C46 60 38 58 30 60 Z" fill={f} />
        <path
          d="M40 40 C44 36 50 35 54 36 M60 60 C64 57 70 57 74 59 M22 66 C25 63 29 62 33 63"
          stroke="#ffffffb3"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M50 66 L50 78 M34 58 L36 66" stroke="#5c3c0c" strokeOpacity="0.45" strokeWidth="2" fill="none" />
      </g>
    ),
  },
  // Pétalos de Cerezo: cinco pétalos.
  cerezo: {
    color: ['#ffe0f0', '#e0609e'],
    draw: (f) => (
      <g>
        {[0, 72, 144, 216, 288].map((r) => (
          <path key={r} transform={`rotate(${r} 50 50)`} d="M50 50 C40 40 40 24 50 18 C60 24 60 40 50 50 Z" fill={f} />
        ))}
        <circle cx="50" cy="50" r="6" fill="#fff6a8" />
      </g>
    ),
  },
  // Dendrógano: semilla luminosa con hojas.
  dendro: {
    color: ['#e2ffc4', '#4f9c2a'],
    draw: (f) => (
      <g>
        <circle cx="50" cy="54" r="18" fill={f} />
        <path d="M50 36 C42 24 30 22 24 26 C30 36 40 38 50 36 Z M50 36 C58 24 70 22 76 26 C70 36 60 38 50 36 Z" fill={f} />
        <circle cx="44" cy="50" r="5" fill="#ffffffaa" />
      </g>
    ),
  },
  // Gotas de Lucine: gota de agua.
  lucine: {
    color: ['#d8f2ff', '#2f8fd8'],
    draw: (f) => (
      <g>
        <path d="M50 16 C62 34 70 46 70 58 A20 20 0 0 1 30 58 C30 46 38 34 50 16 Z" fill={f} />
        <path d="M40 56 C40 64 44 70 50 72" stroke="#ffffffcc" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  // Sacrofuego: llama.
  sacrofuego: {
    color: ['#ffe0b0', '#e2482a'],
    draw: (f) => (
      <g>
        <path d="M50 14 C64 32 74 44 68 62 C65 72 58 80 50 80 C42 80 34 72 32 62 C28 48 40 42 42 30 C46 42 50 44 52 40 C56 32 54 22 50 14 Z" fill={f} />
        <path d="M50 50 C56 58 58 66 54 72 C52 76 48 76 46 72 C43 66 46 58 50 50 Z" fill="#fff3c0" />
      </g>
    ),
  },
  // Hielo Supremo: copo de hielo.
  hielo: {
    color: ['#f4fcff', '#6fb6e8'],
    draw: (f) => (
      <g stroke={f} strokeWidth="6" strokeLinecap="round">
        <path d="M50 18 V82 M22 34 L78 66 M22 66 L78 34" />
        <path d="M50 18 L42 26 M50 18 L58 26 M50 82 L42 74 M50 82 L58 74" strokeWidth="4" />
        <circle cx="50" cy="50" r="7" fill="#ffffff" stroke="none" />
      </g>
    ),
  },
};

export function ItemArt({ id, size = 64 }: { id: string; size?: number }) {
  const it = ITEM_BY_ID[id];
  if (!it) return null;
  const uid = `it-${id}-${size}`;
  // Básico: medallón redondo con su motivo.
  if (!it.recipe) {
    const m = MOTIF[id];
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={it.name}>
        <defs>
          <radialGradient id={`${uid}-bg`} cx="0.4" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#2a3168" />
            <stop offset="1" stopColor="#10142e" />
          </radialGradient>
          <linearGradient id={`${uid}-m`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={m.color[0]} />
            <stop offset="1" stopColor={m.color[1]} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill={`url(#${uid}-bg)`} stroke="#8f9bd8" strokeWidth="3" />
        <g transform="translate(10 10) scale(0.8)">{m.draw(`url(#${uid}-m)`)}</g>
      </svg>
    );
  }
  // Avanzado: marco dorado; el primer motivo grande y el segundo como sello.
  const [a, b] = it.recipe;
  const ma = MOTIF[a];
  const mb = MOTIF[b];
  const same = a === b;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={it.name}>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ma.color[1]} stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#141838" />
          <stop offset="1" stopColor={mb.color[1]} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="1" stopColor="#b98a2a" />
        </linearGradient>
        <linearGradient id={`${uid}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ma.color[0]} />
          <stop offset="1" stopColor={ma.color[1]} />
        </linearGradient>
        <linearGradient id={`${uid}-b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mb.color[0]} />
          <stop offset="1" stopColor={mb.color[1]} />
        </linearGradient>
      </defs>
      <path d="M50 4 L90 27 V73 L50 96 L10 73 V27 Z" fill={`url(#${uid}-bg)`} stroke={`url(#${uid}-rim)`} strokeWidth="4" strokeLinejoin="round" />
      <path d="M50 12 L83 31 V69 L50 88 L17 69 V31 Z" fill="none" stroke="#ffe7a0" strokeOpacity="0.35" strokeWidth="1.5" />
      {same ? (
        <>
          {[0, 60, 120, 180, 240, 300].map((r) => (
            <path key={r} transform={`rotate(${r} 50 50)`} d="M50 16 L53 26 L47 26 Z" fill={ma.color[0]} opacity="0.7" />
          ))}
          <g transform="translate(17 17) scale(0.66)">{ma.draw(`url(#${uid}-a)`)}</g>
        </>
      ) : (
        <>
          <g transform="translate(12 14) scale(0.68)">{ma.draw(`url(#${uid}-a)`)}</g>
          <circle cx="70" cy="70" r="17" fill="#10142e" stroke={`url(#${uid}-rim)`} strokeWidth="2.5" />
          <g transform="translate(56 56) scale(0.28)">{mb.draw(`url(#${uid}-b)`)}</g>
        </>
      )}
    </svg>
  );
}
