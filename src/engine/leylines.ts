import { L } from './lang';
/**
 * Disturbación de Líneas Ley y misiones del Gremio.
 * Solo datos y textos: los efectos se aplican en game.ts (fuera de combate) y combat.ts (en combate).
 */

export type LeyRarity = 'comun' | 'raro' | 'legendario';

export interface LeyDef {
  id: string;
  name: string;
  rarity: LeyRarity;
  desc: string;
  /** Planos en los que puede aparecer (sin esto, en los 3). */
  planes?: number[];
}

/** Texto de los Planos en los que aparece una Línea Ley ('' = en todos). */
export function leyPlanesLabel(l: LeyDef): string {
  if (!l.planes || l.planes.length >= 3) return '';
  return l.planes.length === 1
    ? L(`Solo Plano ${l.planes[0]}`, `Plane ${l.planes[0]} only`)
    : L(`Planos ${l.planes.join(' y ')}`, `Planes ${l.planes.join(' and ')}`);
}

/** Nodos donde aparece la elección (índices 0..17): 1-3, 2-2 y 3-2. */
export const LEY_NODES = [2, 7, 13];
/** Probabilidad de cada rareza por opción, en %. */
export const LEY_ODDS: Record<LeyRarity, number> = {
  comun: 50,
  raro: 35,
  legendario: 15,
};
/** Aumento de ataque, defensa y vida de los enemigos tras elegir (se acumula). */
export const LEY_DIFFICULTY: Record<LeyRarity, number> = {
  comun: 0,
  raro: 0.1,
  legendario: 0.2,
};
export const LEY_RARITY_LABEL: Record<LeyRarity, string> = {
  comun: 'Común',
  raro: 'Raro',
  legendario: 'Legendario',
};

export const LEY_LINES: LeyDef[] = [
  // --- Común (gris) ---
  {
    id: 'riqueza',
    name: 'Líneas Ley de Riqueza',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Si durante los siguientes 5 nodos no usas Mora, obtén 20 Mora.',
  },
  {
    id: 'sabiduria',
    name: 'Líneas Ley de Sabiduría',
    rarity: 'comun',
    desc: 'Obtén 16 de experiencia.',
  },
  {
    id: 'carisma',
    name: 'Carisma',
    rarity: 'comun',
    desc: 'El primer miembro del equipo en On-Field obtiene 20% de ataque.',
  },
  {
    id: 'chuychu',
    name: 'Chuychu',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Chuychu se coloca en Off-Field (no ocupa espacio). Al final de cada combate restaura 2 de vida.',
  },
  {
    id: 'largoplazo',
    name: 'Inversión a Largo Plazo',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Cuando llegues al nivel 5, obtén 30 Mora.',
  },
  {
    id: 'reinicio',
    name: 'Líneas Ley de Reinicio',
    rarity: 'comun',
    desc: 'Obtén 8 refrescadas gratis.',
  },
  {
    id: 'morax',
    name: 'Bendición de Morax',
    rarity: 'comun',
    desc: 'Al inicio del combate, los personajes On-Field obtienen un escudo Geo igual al 10% de su vida máxima.',
  },
  {
    id: 'barbatos',
    name: 'Bendición de Barbatos',
    rarity: 'comun',
    desc: 'Al inicio del combate, los personajes On-Field obtienen 15% de velocidad de ataque.',
  },
  {
    id: 'reclutamiento',
    name: 'Reclutamiento',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Obtén 4 personajes de 2★ aleatorios.',
  },
  {
    id: 'revitalizacion',
    name: 'Revitalización',
    rarity: 'comun',
    desc: 'Aumenta la vida máxima en 20 y restaura 20 de vida.',
  },
  {
    id: 'inversioneco',
    name: 'Inversión Económica',
    rarity: 'comun',
    planes: [1],
    desc: 'Si tu equipo solo tiene personajes de 1★ y/o 2★, aumenta el ataque 10%, la defensa 10% y la Maestría Elemental en 25.',
  },
  {
    id: 'modofacil',
    name: 'Modo Fácil',
    rarity: 'comun',
    planes: [1],
    desc: 'Al llegar al Plano 2, se quita al azar uno de los nodos de Locura que quedan.',
  },
  {
    id: 'sakoku',
    name: 'Decreto Sakoku',
    rarity: 'comun',
    desc: 'Si tu equipo tiene solo personajes de Inazuma, aumenta el ataque 10%. Obtén 4 Mora.',
  },
  {
    id: 'doblehogar',
    name: 'Doble Hogar',
    rarity: 'comun',
    desc: 'Obtén a Bennett. ¡Bennett también pertenece a Mondstadt!',
  },
  {
    id: 'xavier',
    name: 'Xavier',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Cada 4 nodos, obtén un personaje de Fontaine aleatorio de 2★ o menos.',
  },
  {
    id: 'vision',
    name: 'Visión',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Dentro de 5 nodos, eliges entre 3 Líneas Ley Raras (no suben la dificultad).',
  },
  {
    id: 'tablaalquimia',
    name: 'Tabla de Alquimia',
    rarity: 'comun',
    desc: 'Obtén todas las pociones comunes de los Caballeros de Favonius (Velocidad, Ataque, Defensa y Vida) y 8 Mora.',
  },
  {
    id: 'aranyaka',
    name: 'Aranyaka',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Ahora y al inicio de cada Plano, la tienda se llena de personajes de Sumeru, con las rarezas de tu nivel.',
  },
  {
    id: 'estatua',
    name: 'Estatua de los Siete',
    rarity: 'raro',
    desc: 'El primer personaje que revive en cada combate no resta tiempo.',
  },
  {
    id: 'apuestas',
    name: 'Juego de Apuestas',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Pierde 30 de vida y obtén dos dados Hydro. Ahora y al inicio de cada nodo se lanzan: si salen dos números iguales, se elimina este objeto y obtienes a Yelan.',
  },
  // --- Raro (azul) ---
  {
    id: 'medalla_mondstadt',
    name: 'Medalla de Mondstadt',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Mondstadt y a Jean.',
  },
  {
    id: 'medalla_liyue',
    name: 'Medalla de Liyue',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Liyue y a Xiangling.',
  },
  {
    id: 'medalla_errante',
    name: 'Medalla de Errante',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Errante y a Clorinde.',
  },
  {
    id: 'medalla_fontaine',
    name: 'Medalla de Fontaine',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Fontaine y a Navia.',
  },
  {
    id: 'medalla_gremio',
    name: 'Medalla del Gremio',
    rarity: 'raro',
    desc: 'Obtén una Medalla del Gremio de Aventureros y a Fischl.',
  },
  {
    id: 'medalla_favonius',
    name: 'Medalla de Favonius',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Favonius y a Amber.',
  },
  { id: 'medalla_sumeru', name: 'Medalla de Sumeru', rarity: 'raro', desc: 'Obtén una Medalla de Sumeru y a Cyno.' },
  {
    id: 'medalla_inazuma',
    name: 'Medalla de Inazuma',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Inazuma y a Yoimiya.',
  },
  {
    id: 'medalla_natlan',
    name: 'Medalla de Natlan',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Natlan y a Xilonen.',
  },
  {
    id: 'medalla_nodkrai',
    name: 'Medalla de Nod Krai',
    rarity: 'raro',
    desc: 'Obtén una Medalla de Nod Krai y a Aino.',
  },
  {
    id: 'mercenarios',
    name: 'Mercenarios',
    rarity: 'raro',
    desc: 'Mientras haya exactamente 2 Errantes en el equipo, sus bonos se multiplican un 50% adicional.',
  },
  {
    id: 'refuerzos',
    name: 'Refuerzos Poderosos',
    rarity: 'raro',
    planes: [3],
    desc: 'El próximo personaje de 4★ que compres llega en Tier 2. Obtén 5 refrescadas gratis.',
  },
  {
    id: 'talento',
    name: 'Ampliación de Talento',
    rarity: 'raro',
    planes: [1, 2],
    desc: 'Mientras tengas 8 o más personajes en la banca, +2 de experiencia al inicio de cada nodo.',
  },
  {
    id: 'wayob',
    name: 'Wayob Tribal',
    rarity: 'raro',
    desc: 'Mientras el lazo de Natlan esté activo, el modo Nightsoul dura el doble.',
  },
  {
    id: 'estudio',
    name: 'Plan de Estudio',
    rarity: 'raro',
    planes: [1, 2],
    desc: 'Mientras el lazo de Sumeru esté activo, ganas 2 puntos de calificación más por combate.',
  },
  {
    id: 'vision2',
    name: 'Visión+',
    rarity: 'raro',
    planes: [1, 2],
    desc: 'Dentro de 5 nodos, eliges entre 3 Líneas Ley Legendarias (no suben la dificultad).',
  },
  {
    id: 'cuaderno',
    name: 'Cuaderno del Aventurero',
    rarity: 'raro',
    desc: 'Obtén 2 Comisiones de Copia del Gremio y 7 Mora.',
  },
  {
    id: 'seirai',
    name: 'Climatología Seirai',
    rarity: 'raro',
    desc: 'Los rayos de Inazuma caen 1 s más seguido. Obtén 6 Mora.',
  },
  {
    id: 'veterania',
    name: 'Veteranía',
    rarity: 'raro',
    planes: [3],
    desc: 'Por cada 4 Mora que tengas (máx. 32), pierdes 4 Mora y obtienes un personaje de 4★ al azar. Obtén una Comisión de Copia Premium.',
  },
  {
    id: 'desercion',
    name: 'Deserción',
    rarity: 'raro',
    desc: 'El primer personaje del campo pierde sus lazos, pero gana +100% de ataque y defensa. Cambia si cambias el orden.',
  },
  {
    id: 'narciso',
    name: 'Orden Cruz Narciso',
    rarity: 'raro',
    planes: [2],
    desc: 'Cuando el valor de venta de tu campo y tu banca llegue a 50 Mora, obtén a Sandrone.',
  },
  {
    id: 'reclutamiento2',
    name: 'Reclutamiento+',
    rarity: 'raro',
    planes: [1, 2],
    desc: 'Obtén 1 personaje de 3★, 1 de 2★ y 1 de 1★.',
  },
  {
    id: 'ingresos',
    name: 'Ingresos',
    rarity: 'raro',
    planes: [1, 2],
    desc: 'Obtén 4 Mora. Al entrar a un nodo nuevo, obtén 2 Mora.',
  },
  {
    id: 'erudicion',
    name: 'Erudición',
    rarity: 'raro',
    planes: [1, 2],
    desc: 'Ahora y al inicio de cada Plano, obtén 8 de experiencia.',
  },
  {
    id: 'cortocircuito',
    name: 'Corto Circuito',
    rarity: 'raro',
    desc: 'Las reacciones Electro hacen 25% más de daño.',
  },
  {
    id: 'llamas',
    name: 'Llamas Ardientes',
    rarity: 'raro',
    desc: 'Las reacciones Pyro hacen 25% más de daño.',
  },
  {
    id: 'ruptura',
    name: 'Ruptura',
    rarity: 'raro',
    desc: 'Los golpes críticos tienen 20% de probabilidad de reducir la defensa del objetivo en 30% (6 s).',
  },
  // --- Legendario (dorado) ---
  {
    id: 'waltz',
    name: 'Mitternachts Waltz',
    rarity: 'legendario',
    desc: 'Obtén a Fischl. Fischl puede ir On-Field y Oz pasa a Off-Field (no ocupa espacio): cada ataque normal de Fischl hace que Oz ataque en sincronía con daño Electro. Fischl obtiene 20% de ataque y 15% de velocidad de ataque.',
  },
  {
    id: 'reclutamiento3',
    name: 'Reclutamiento++',
    rarity: 'legendario',
    desc: 'Obtén un personaje de 4★ aleatorio y 3 refrescadas gratis.',
  },
  {
    id: 'pacto',
    name: 'Pacto de Sangre',
    rarity: 'legendario',
    planes: [1, 2],
    desc: 'Comprar experiencia cuesta 8 de vida en lugar de Mora. Después de la batalla del jefe, restaura 40 de vida.',
  },
  {
    id: 'banco',
    name: 'Trato con el Banco del Norte',
    rarity: 'legendario',
    planes: [1, 2],
    desc: 'Ya no ganas interés. Al inicio de cada nodo, gana 4 de experiencia adicional. Obtén 15 Mora.',
  },
  {
    id: 'ganancias',
    name: 'Ganancias Infinitas',
    rarity: 'legendario',
    desc: 'El interés máximo sube en 9 Mora (de 3 a 12). Obtén 30 Mora.',
  },
  {
    id: 'alquimia',
    name: 'Alquimia++',
    rarity: 'legendario',
    planes: [1, 2],
    desc: 'Los efectos de las pociones básicas de Sucrose se doblan. Después de 5 nodos, obtén a Albedo.',
  },
  {
    id: 'contratos',
    name: 'País de los Contratos',
    rarity: 'legendario',
    desc: 'Mientras el lazo Liyue esté activo, sus efectos se doblan. Obtén a Hu Tao.',
  },
  {
    id: 'draconicas',
    name: 'Esencias Dracónicas',
    rarity: 'legendario',
    desc: 'Los bonos de Fontaine también dan el mismo porcentaje de ataque. Obtén a Escoffier.',
  },
  {
    id: 'espirituales',
    name: 'Artes Espirituales',
    rarity: 'legendario',
    desc: 'Obtén a Shenhe. Shenhe no ocupa espacio en el equipo. Los enemigos reciben 25% más de daño Cryo mientras Shenhe esté en el equipo.',
  },
  {
    id: 'promocion',
    name: 'Promoción',
    rarity: 'legendario',
    planes: [1, 2],
    desc: 'Obtén un personaje de 1★ aleatorio en Tier 3.',
  },
  {
    id: 'ultimatum',
    name: 'Ultimátum Elemental',
    rarity: 'legendario',
    desc: 'Si tu equipo tiene personajes de un solo elemento (mínimo 2), aumenta el ataque y la defensa 40%.',
  },
  {
    id: 'forense',
    name: 'Estudios Forenses',
    rarity: 'legendario',
    desc: 'Obtén a Emilie. Mientras Emilie esté en el equipo, su Maestría Elemental sube 100, la Quemadura hace 50% más de daño y tiene 50% de probabilidad de extenderse a los demás enemigos.',
  },
  {
    id: 'krumkake',
    name: 'Taller de Krumkake Cling-clang',
    rarity: 'legendario',
    planes: [1],
    desc: 'Obtén a Aino y a Ineffa en Tier 2 bloqueada (no se puede vender ni añadir al equipo). En 10 nodos Aino repara a Ineffa y la equipa con Cumulonimbo. Cada victoria quita 1 nodo más a la cuenta.',
  },
  {
    id: 'trueque',
    name: 'Trueque Básico',
    rarity: 'legendario',
    planes: [1],
    desc: 'Puedes tener 4 personajes en el campo sin subir de nivel, pero por el resto de la partida se anulan los lazos de región y de facción (solo funcionan los lazos únicos).',
  },
  {
    id: 'kitsune',
    name: 'Máscara Kitsune',
    rarity: 'legendario',
    planes: [1, 2],
    desc: 'El bono Yokai por combate sube 2% más y su tope pasa a 50%. Obtén a Kujou Sara.',
  },
  {
    id: 'estrellas',
    name: 'Entidad de las Estrellas',
    rarity: 'legendario',
    planes: [1, 2],
    desc: 'Obtén a Skirk. El estudiante de la Profesora necesita 1 combate menos para completar el entrenamiento.',
  },
  {
    id: 'algoritmo',
    name: 'Algoritmo de Existencia',
    rarity: 'legendario',
    planes: [3],
    desc: 'Obtén a Sandrone. Después de 2 nodos, obtén a Columbina, recupera 40 de vida y recibe 20 Mora.',
  },
  {
    id: 'samurai',
    name: 'Arte Samurái',
    rarity: 'legendario',
    planes: [1],
    desc: 'Obtén a Kaedehara Kazuha y Kamisato Ayaka. Mientras ambos estén en el campo, los dos ganan +25% de probabilidad y daño crítico.',
  },
  {
    id: 'lockin',
    name: '"Lock-In"',
    rarity: 'legendario',
    planes: [3],
    desc: 'Obtén una Comisión de Copia Premium y 5 refrescadas gratis. Al refrescar 7 veces en un nodo, la tienda ofrece personajes de 5★ (una vez por nodo).',
  },
  {
    id: 'patriotidad',
    name: 'Patriotidad',
    rarity: 'legendario',
    planes: [2, 3],
    desc: 'Cada 2 refrescadas, la tienda ofrece un personaje del lazo del primer personaje del campo.',
  },
  {
    id: 'oda',
    name: 'Oda Incandescente de la Resurrección',
    rarity: 'legendario',
    planes: [1],
    desc: 'Obtén a Mavuika. Cuando llegue a 5★, obtén una Comisión de Copia Premium y 10 Mora.',
  },
  {
    id: 'cocina',
    name: 'Cocina a Alta y Baja Presión',
    rarity: 'legendario',
    desc: 'Obtén a Xiangling y Escoffier. Ninguna de las dos ocupa espacio en el campo.',
  },
  {
    id: 'carassius',
    name: 'Carassius Auratus',
    rarity: 'legendario',
    planes: [1],
    desc: 'Obtén a Yoimiya. Sus ataques normales son 50% más rápidos. Su vida, ataque y defensa suben 35% al obtener esta Línea Ley y otro 35% al inicio de cada Plano.',
  },
  {
    id: 'tour',
    name: 'Tour de Nod Krai',
    rarity: 'legendario',
    planes: [1],
    desc: '¡Linnea te ofrece un tour por Nod Krai! Obtén a Linnea; en el siguiente nodo, a Aino; al iniciar el Plano 2, a Flins y Lauma; al iniciar el Plano 3, a Ineffa y Nefer; antes del jefe del Plano 3, a Columbina.',
  },
  {
    id: 'segunda',
    name: 'Segunda Oportunidad',
    rarity: 'legendario',
    planes: [2],
    desc: 'Si tu vida llega a 0, recuperas 40 de vida y ganas 40 de experiencia (una vez).',
  },
  {
    id: 'irminsul',
    name: 'Irminsul',
    rarity: 'legendario',
    planes: [1],
    desc: 'Las Líneas Ley ofrecidas se pueden refrescar hasta 3 veces y siempre son una común, una rara y una legendaria. Al obtenerla, eliges otra Línea Ley.',
  },
  // Objetos (nuevo7)
  { id: 'tratado', name: 'Tratado de Armas', rarity: 'comun', desc: 'Obtén 2 objetos básicos al azar.' },
  { id: 'camara', name: 'Cámara de los Secretos', rarity: 'comun', planes: [1], desc: 'Obtén a Jahoda. Si Jahoda participa en 12 combates, obtén a Nefer.' },
  {
    id: 'dori',
    name: 'Contrato con Dori',
    rarity: 'comun',
    planes: [1, 2],
    desc: 'Pierde 30 de vida. Al inicio del Plano 3, obtén todos los objetos básicos.',
  },
  { id: 'set', name: 'Set de Artefactos', rarity: 'comun', desc: 'Obtén un objeto básico al azar. Si un personaje lleva 3 objetos avanzados, todas sus estadísticas suben 10%.' },
  { id: 'carrera', name: 'Carrera Armamentista', rarity: 'raro', planes: [1, 2], desc: 'Obtén un objeto básico al azar. Cada 4 nodos, obtén otro.' },
];

export const LEY_BY_ID: Record<string, LeyDef> = Object.fromEntries(LEY_LINES.map((l) => [l.id, l]));

/** Medallas: equipables que dan el lazo a quien las lleva. */
export const MEDAL_NAME: Record<string, string> = {
  mondstadt: 'Medalla de Mondstadt',
  liyue: 'Medalla de Liyue',
  errante: 'Medalla de Errante',
  fontaine: 'Medalla de Fontaine',
  gremio: 'Medalla del Gremio',
  favonius: 'Medalla de Favonius',
  inazuma: 'Medalla de Inazuma',
  sumeru: 'Medalla de Sumeru',
  natlan: 'Medalla de Natlan',
  nodkrai: 'Medalla de Nod Krai',
};
/** Martillos de Herrero que dan los nodos de Recompensa. */
export const HAMMERS_PER_REWARD_NODE = 2;

/** Efectos de Líneas Ley que se aplican dentro del combate. */
export interface RunMods {
  carisma?: boolean;
  morax?: boolean;
  barbatos?: boolean;
  inversionEco?: boolean;
  cortoCircuito?: boolean;
  llamas?: boolean;
  ruptura?: boolean;
  waltz?: boolean;
  contratos?: boolean;
  draconicas?: boolean;
  espirituales?: boolean;
  ultimatum?: boolean;
  forense?: boolean;
  sakoku?: boolean;
  estatua?: boolean;
  wayob?: boolean;
  seirai?: boolean;
  mercenarios?: boolean;
  trueque?: boolean;
  /** Bendición Comunicación Animal (solo el siguiente combate). */
  animal?: boolean;
}

export function runModsFrom(leyLines: string[]): RunMods {
  const has = (id: string) => leyLines.includes(id);
  return {
    carisma: has('carisma'),
    morax: has('morax'),
    barbatos: has('barbatos'),
    inversionEco: has('inversioneco'),
    cortoCircuito: has('cortocircuito'),
    llamas: has('llamas'),
    ruptura: has('ruptura'),
    waltz: has('waltz'),
    contratos: has('contratos'),
    draconicas: has('draconicas'),
    espirituales: has('espirituales'),
    ultimatum: has('ultimatum'),
    forense: has('forense'),
    sakoku: has('sakoku'),
    estatua: has('estatua'),
    wayob: has('wayob'),
    seirai: has('seirai'),
    mercenarios: has('mercenarios'),
    trueque: has('trueque'),
  };
}

// ---------- Misiones del Gremio ----------

export type GuildReward = 'mora5' | 'gremioUnit' | 'commission' | 'commissionPremium';

export interface GuildMission {
  id: string;
  /** Escalón del Gremio que la desbloquea (0 = 1 miembro … 3 = 4 miembros). */
  tier: number;
  text: string;
  reward: GuildReward;
  /** false = no se puede hacer en esta versión. */
  available?: boolean;
}

export const GUILD_REWARD_TEXT: Record<GuildReward, string> = {
  mora5: '5 Mora',
  gremioUnit: '1 personaje 1★/2★ del Gremio',
  commission: 'Comisión de copia: eliges un personaje de 3★ o menos',
  commissionPremium: 'Comisión de copia premium: eliges un personaje de 5★ o menos (máx. un 5★ gratis por Plano)',
};

export const GUILD_MISSIONS: GuildMission[] = [
  { id: 'g_racha', tier: 0, text: 'Gana 3 combates seguidos', reward: 'mora5' },
  {
    id: 'g_norefresh',
    tier: 0,
    text: 'No refresques la tienda con Mora durante 6 nodos',
    reward: 'mora5',
  },
  {
    id: 'g_xp12',
    tier: 0,
    text: 'Invierte 12 Mora en experiencia',
    reward: 'mora5',
  },
  { id: 'g_nivel4', tier: 1, text: 'Sube a nivel 4', reward: 'gremioUnit' },
  {
    id: 'g_tier3',
    tier: 1,
    text: 'Sube un personaje a Tier 3',
    reward: 'gremioUnit',
  },
  {
    id: 'g_refresh20',
    tier: 1,
    text: 'Invierte 20 Mora en refrescar',
    reward: 'gremioUnit',
  },
  {
    id: 'g_dostier3',
    tier: 2,
    text: 'Ten 2 personajes en Tier 3',
    reward: 'commission',
  },
  { id: 'g_nivel5', tier: 2, text: 'Sube a nivel 5', reward: 'commission' },
  {
    id: 'g_nivel6',
    tier: 3,
    text: 'Sube a nivel 6',
    reward: 'commissionPremium',
  },
  {
    id: 'g_nomora3',
    tier: 3,
    text: 'No uses Mora durante 3 nodos',
    reward: 'commissionPremium',
  },
  {
    id: 'g_viajero',
    tier: 3,
    text: 'El Viajero participa en 3 combates',
    reward: 'commissionPremium',
    available: false,
  },
];

export const GUILD_BY_ID: Record<string, GuildMission> = Object.fromEntries(GUILD_MISSIONS.map((m) => [m.id, m]));
