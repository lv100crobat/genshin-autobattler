// Ilustraciones de las Pociones de Sucrose (SVG propio): frasco, líquido de color y un símbolo.

interface PotionLook {
  shape: 'round' | 'tall' | 'flat' | 'heart' | 'twin' | 'spike';
  liquid: [string, string];
  glow: string;
  symbol: string;
}

const LOOK: Record<string, PotionLook> = {
  // Velocidad: frasco redondo, viento turquesa.
  velocidad: {
    shape: 'round',
    liquid: ['#9ff5e0', '#2bb39a'],
    glow: '#7fffe0',
    symbol: 'M38 58 C44 50 56 50 60 56 C63 61 56 64 53 60 M34 66 C44 62 56 64 66 66',
  },
  // Ataque: frasco alto, rojo fuego con una llama.
  ataque: {
    shape: 'tall',
    liquid: ['#ffb07a', '#d8432b'],
    glow: '#ff8a5a',
    symbol: 'M50 50 C56 58 58 62 55 68 C53 72 47 72 45 68 C42 62 47 60 48 55 C50 60 52 58 50 50 Z',
  },
  // Defensa: frasco ancho, ámbar con un escudo.
  defensa: { shape: 'flat', liquid: ['#ffe39a', '#c98a1b'], glow: '#ffd36a', symbol: 'M50 52 L60 56 C60 64 56 69 50 72 C44 69 40 64 40 56 Z' },
  // Vida: frasco con forma de corazón, verde.
  vida: { shape: 'heart', liquid: ['#b8f58a', '#3e9f3a'], glow: '#a6ff7a', symbol: 'M46 60 H54 M50 56 V64' },
  // Duplicadora: dos frascos dorados.
  duplicadora: { shape: 'twin', liquid: ['#fff1a8', '#d9a520'], glow: '#ffe066', symbol: '' },
  // Prohibida: frasco puntiagudo violeta con un ala (Gran Espíritu del Viento).
  prohibida: {
    shape: 'spike',
    liquid: ['#d9b3ff', '#6a2fc0'],
    glow: '#c48bff',
    symbol: 'M40 66 C44 56 52 52 62 52 C58 58 56 62 48 66 C52 66 54 68 56 70 C50 71 44 70 40 66 Z',
  },
};

function flask(shape: PotionLook['shape']): { glass: string; liquid: string; neck: [number, number, number, number] } {
  switch (shape) {
    case 'tall':
      return {
        glass: 'M42 22 H58 V40 C66 44 68 52 68 62 V78 C68 84 64 88 58 88 H42 C36 88 32 84 32 78 V62 C32 52 34 44 42 40 Z',
        liquid: 'M34 56 H66 V78 C66 83 62 86 58 86 H42 C38 86 34 83 34 78 Z',
        neck: [42, 14, 16, 10],
      };
    case 'flat':
      return {
        glass: 'M43 26 H57 V40 C74 44 82 54 82 66 C82 80 68 88 50 88 C32 88 18 80 18 66 C18 54 26 44 43 40 Z',
        liquid: 'M20 62 H80 C80 78 66 86 50 86 C34 86 20 78 20 62 Z',
        neck: [43, 18, 14, 10],
      };
    case 'heart':
      return {
        glass: 'M44 24 H56 V38 C62 32 78 34 80 50 C82 66 62 80 50 90 C38 80 18 66 20 50 C22 34 38 32 44 38 Z',
        liquid: 'M22 54 H78 C76 68 60 80 50 88 C40 80 24 68 22 54 Z',
        neck: [44, 16, 12, 10],
      };
    case 'spike':
      return {
        glass: 'M44 22 H56 V40 L76 72 C78 82 70 88 60 88 H40 C30 88 22 82 24 72 L44 40 Z',
        liquid: 'M32 60 H68 L74 74 C76 82 70 86 60 86 H40 C30 86 24 82 26 74 Z',
        neck: [44, 14, 12, 10],
      };
    default:
      return {
        glass: 'M43 24 H57 V40 C70 44 78 54 78 64 C78 78 66 88 50 88 C34 88 22 78 22 64 C22 54 30 44 43 40 Z',
        liquid: 'M24 60 H76 C76 76 64 86 50 86 C36 86 24 76 24 60 Z',
        neck: [43, 16, 14, 10],
      };
  }
}

export function PotionIcon({ id, size = 40 }: { id: string; size?: number }) {
  const look = LOOK[id] ?? LOOK.velocidad;
  const uid = `p-${id}-${size}`;
  if (look.shape === 'twin') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-l`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={look.liquid[0]} />
            <stop offset="1" stopColor={look.liquid[1]} />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="90" rx="34" ry="5" fill="#000" opacity="0.25" />
        {[
          [30, -8],
          [62, 8],
        ].map(([x, rot], i) => (
          <g key={i} transform={`rotate(${rot} ${x} 60)`}>
            <rect x={x - 6} y="18" width="12" height="8" rx="2" fill="#a0703a" />
            <path
              d={`M${x - 6} 26 H${x + 6} V40 C${x + 16} 44 ${x + 18} 52 ${x + 18} 62 C${x + 18} 76 ${x + 10} 86 ${x} 86 C${x - 10} 86 ${x - 18} 76 ${x - 18} 62 C${x - 18} 52 ${x - 16} 44 ${x - 6} 40 Z`}
              fill="#ffffff22"
              stroke="#e8f0ff"
              strokeWidth="2.5"
            />
            <path d={`M${x - 16} 60 H${x + 16} C${x + 16} 74 ${x + 9} 84 ${x} 84 C${x - 9} 84 ${x - 16} 74 ${x - 16} 60 Z`} fill={`url(#${uid}-l)`} />
            <path d={`M${x - 10} 46 C${x - 14} 52 ${x - 14} 58 ${x - 13} 62`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" fill="none" />
          </g>
        ))}
        <path d="M46 36 L48 30 L50 36 L56 38 L50 40 L48 46 L46 40 L40 38 Z" fill="#fff6c8" />
      </svg>
    );
  }
  const f = flask(look.shape);
  const [nx, ny, nw, nh] = f.neck;
  const line = look.shape === 'round' || look.shape === 'heart';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.liquid[0]} />
          <stop offset="1" stopColor={look.liquid[1]} />
        </linearGradient>
        <radialGradient id={`${uid}-g`} cx="0.5" cy="0.6" r="0.5">
          <stop offset="0" stopColor={look.glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={look.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="62" r="44" fill={`url(#${uid}-g)`} />
      <ellipse cx="50" cy="91" rx="28" ry="4.5" fill="#000" opacity="0.25" />
      <rect x={nx - 2} y={ny} width={nw + 4} height={nh} rx="3" fill="#a0703a" stroke="#6b4520" strokeWidth="1.5" />
      <path d={f.glass} fill="#ffffff1f" stroke="#e8f0ff" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={f.liquid} fill={`url(#${uid}-l)`} />
      <path d={f.liquid} fill="none" stroke="#ffffff55" strokeWidth="1" />
      {look.symbol && (
        <path
          d={look.symbol}
          fill={line ? 'none' : '#ffffffd9'}
          stroke={line ? '#ffffffe6' : 'none'}
          strokeWidth={line ? 3.5 : 0}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <path d="M32 52 C29 58 29 66 31 72" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" fill="none" />
      <circle cx="62" cy="70" r="2.2" fill="#fff" opacity="0.7" />
      <circle cx="56" cy="76" r="1.4" fill="#fff" opacity="0.6" />
    </svg>
  );
}
