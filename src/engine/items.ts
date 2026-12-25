// Objetos: 7 básicos y 28 avanzados (combinación de dos básicos).
// Cada personaje lleva hasta 3. Los básicos dan estadísticas; los avanzados, además, una habilidad.

export type ItemStat = 'atkSpeed' | 'def' | 'cdr' | 'em' | 'hp' | 'atk' | 'crit' | 'heal';

export interface ItemDef {
  id: string;
  name: string;
  desc: string;
  /** Estadísticas en fracción (0,05 = +5%). `crit` suma a la probabilidad y al daño crítico. */
  stats: Partial<Record<ItemStat, number>>;
  /** Los dos básicos que lo forman (solo avanzados). */
  recipe?: [string, string];
}

export const MAX_ITEMS_PER_UNIT = 3;

const B = (id: string, name: string, stat: ItemStat, label: string): ItemDef => ({ id, name, desc: `+5% de ${label}.`, stats: { [stat]: 0.05 } });

export const BASIC_ITEMS: ItemDef[] = [
  B('viento', 'Vientos de la Libertad', 'atkSpeed', 'velocidad de ataque'),
  B('geolito', 'Geolitos', 'def', 'defensa'),
  B('cerezo', 'Pétalos de Cerezo', 'cdr', 'reducción de enfriamiento de habilidad'),
  B('dendro', 'Dendrógano', 'em', 'Maestría Elemental'),
  B('lucine', 'Gotas de Lucine', 'hp', 'vida máxima'),
  B('sacrofuego', 'Sacrofuego', 'atk', 'ataque'),
  { id: 'hielo', name: 'Hielo Supremo', desc: '+5% de probabilidad y daño crítico.', stats: { crit: 0.05 } },
];

const STAT_LABEL: Record<ItemStat, string> = {
  atkSpeed: 'velocidad de ataque',
  def: 'defensa',
  cdr: 'reducción de habilidad',
  em: 'Maestría Elemental',
  hp: 'vida',
  atk: 'ataque',
  crit: 'probabilidad y daño crítico',
  heal: 'amplificación de curación',
};
const BASIC_STAT: Record<string, ItemStat> = {
  viento: 'atkSpeed',
  geolito: 'def',
  cerezo: 'cdr',
  dendro: 'em',
  lucine: 'hp',
  sacrofuego: 'atk',
  hielo: 'crit',
};

/** [básico A, básico B, id, nombre, habilidad] */
const ADV: [string, string, string, string, string][] = [
  ['viento', 'viento', 'tempestad', 'Tempestad', '5% de probabilidad de evadir ataques.'],
  ['viento', 'geolito', 'aura_rocosa', 'Aura Rocosa', 'Devuelve al atacante el 3% del daño recibido.'],
  ['viento', 'cerezo', 'corrientes', 'Corrientes Eléctricas', 'Sus ataques normales tienen 5% de reiniciar la habilidad (enfriamiento: 30 s).'],
  ['viento', 'dendro', 'cultivo', 'Cultivo Eólico', 'Si es Anemo o Dendro, al usar su habilidad gana +100 de Maestría Elemental durante 5 s.'],
  ['viento', 'lucine', 'remolino', 'Remolino', 'Cuando provoca Torbellino, cura al equipo un 5% de su vida máxima.'],
  ['viento', 'sacrofuego', 'aire_caliente', 'Aire Caliente', 'Cada 10 s de combate gana +3% de velocidad de ataque y de ataque (se acumula).'],
  ['viento', 'hielo', 'tormenta_hielo', 'Tormenta de Hielo', 'Sus golpes críticos ralentizan al enemigo un 10% durante 3 s.'],
  ['geolito', 'geolito', 'pilar', 'Pilar de Piedra', 'Si es Geo, gana ataque igual al 70% de su defensa.'],
  ['geolito', 'cerezo', 'pararrayos', 'Pararrayos', 'Atrae a todos los enemigos y los obliga a atacarle. Cada golpe recibido le da +1% de defensa (máx. 20%).'],
  ['geolito', 'dendro', 'suelo_mineral', 'Suelo Mineral', 'Sus reacciones Dendro hacen 20% más de daño.'],
  [
    'geolito',
    'lucine',
    'aguamarina',
    'Aguamarina',
    'Al provocar Cristalizar, la vida máxima del equipo sube 15% (una vez por combate). Su Cristalización-Lunar hace 30% más de daño.',
  ],
  ['geolito', 'sacrofuego', 'geomagma', 'Geomagma Cristalizada', 'Da +15% de defensa y ataque a todo el equipo.'],
  ['geolito', 'hielo', 'prisma', 'Prisma', 'Al bajar al 50% de vida obtiene un escudo igual al 30% de su vida máxima (una vez por combate).'],
  ['cerezo', 'cerezo', 'conductor', 'Conductor de Cerezo', 'Cada 3 usos de su habilidad, usa su definitiva aunque esté en enfriamiento.'],
  ['cerezo', 'dendro', 'presteza', 'Presteza', 'Su Intensificación y su Propagación (Aceleración) hacen 30% más de daño.'],
  [
    'cerezo',
    'lucine',
    'cumulonimbo',
    'Cumulonimbo',
    'Su Electrocargado tiene 10% de aturdir al enemigo 2 s (la mitad contra élites y jefes). Su Cargado-Lunar hace 30% más de daño.',
  ],
  ['cerezo', 'sacrofuego', 'bombas_klee', 'Bombas de Klee', 'Si es Electro o Pyro, su Sobrecarga reduce la defensa de los enemigos un 20% durante 5 s.'],
  ['cerezo', 'hielo', 'granizo', 'Granizo Eléctrico', 'Sus golpes críticos le dan +20% de ataque durante 5 s.'],
  ['dendro', 'dendro', 'akasha', 'Terminal Akasha', 'Al provocar una reacción con Dendro, gana +200 de Maestría Elemental durante 5 s.'],
  [
    'dendro',
    'lucine',
    'erinias',
    'Raíces de Erinias',
    'Si es Dendro o Hydro, su Florecimiento tiene 50% de crear otro núcleo. Su Florecimiento-Lunar hace 30% más de daño.',
  ],
  ['dendro', 'sacrofuego', 'llamas_irminsul', 'Llamas de Irminsul', 'Los enemigos afectados por Pyro reciben 20% más de su daño. Su Quemadura dura 50% más.'],
  [
    'dendro',
    'hielo',
    'mandragoras',
    'Mandrágoras de Embla',
    'Empieza con 3 mandrágoras. Al recibir un golpe consume una y hace al atacante daño igual al 200% de su Maestría Elemental (enfriamiento: 5 s).',
  ],
  ['lucine', 'lucine', 'oceanida', 'Núcleo de Oceanida', '+15% de amplificación de curación. La vida máxima de todo el equipo sube 15%.'],
  [
    'lucine',
    'sacrofuego',
    'botella_termal',
    'Botella Termal del Pueblo de los Manantiales',
    'Si provoca Vaporizar, el daño extra se extiende a los demás enemigos como daño Hydro.',
  ],
  ['lucine', 'hielo', 'shivada', 'Cristal de Shivada', 'Si es Cryo o Hydro, hace 20% más de daño a los enemigos congelados.'],
  ['sacrofuego', 'sacrofuego', 'phlogiston', 'Phlogiston', 'Su ataque sube un 40% adicional.'],
  ['sacrofuego', 'hielo', 'kresnikita', 'Kresnikita', 'Si provoca Derretir, el ataque de todo el equipo sube 15% (una vez por combate).'],
  ['hielo', 'hielo', 'tsarina', 'Promesa de la Tsarina', 'Recibe 15% menos daño. Por cada 20% de vida que le falte, +5% de probabilidad y daño crítico.'],
];

export const ADVANCED_ITEMS: ItemDef[] = ADV.map(([a, b, id, name, ability]) => {
  const stats: Partial<Record<ItemStat, number>> = {};
  if (a === b) stats[BASIC_STAT[a]] = 0.2;
  else {
    stats[BASIC_STAT[a]] = 0.1;
    stats[BASIC_STAT[b]] = 0.1;
  }
  if (id === 'oceanida') stats.heal = 0.15;
  const statText = Object.entries(stats)
    .map(([k, v]) => `+${Math.round(v! * 100)}% de ${STAT_LABEL[k as ItemStat]}`)
    .join(', ');
  return { id, name, desc: `${statText}. ${ability}`, stats, recipe: [a, b] };
});

export const ITEMS: ItemDef[] = [...BASIC_ITEMS, ...ADVANCED_ITEMS];
export const ITEM_BY_ID: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const isBasicItem = (id: string) => BASIC_ITEMS.some((b) => b.id === id);
export const isAdvancedItem = (id: string) => !!ITEM_BY_ID[id]?.recipe;

/** Objeto avanzado que forman dos básicos (en cualquier orden). */
export function combineItems(a: string, b: string): string | null {
  const r = ADVANCED_ITEMS.find((i) => (i.recipe![0] === a && i.recipe![1] === b) || (i.recipe![0] === b && i.recipe![1] === a));
  return r?.id ?? null;
}

/** Suma de estadísticas de una lista de objetos. */
export function itemStats(ids: string[]): Record<ItemStat, number> {
  const out: Record<ItemStat, number> = { atkSpeed: 0, def: 0, cdr: 0, em: 0, hp: 0, atk: 0, crit: 0, heal: 0 };
  for (const id of ids) for (const [k, v] of Object.entries(ITEM_BY_ID[id]?.stats ?? {})) out[k as ItemStat] += v!;
  return out;
}
