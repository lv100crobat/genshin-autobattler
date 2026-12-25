import { ENEMY_ATK_TUNING, ENEMY_HP_TUNING, MADNESS_MULT, MAP, PLANE_INFLATION } from './config';
import type { Element, NodeType } from './types';

export interface EnemyDef {
  id: string;
  name: string;
  hp: number;
  atk: number;
  def: number;
  /** Segundos entre ataques. */
  interval: number;
  element?: Element;
  /** Si es true, cada ataque golpea a todos los aliados On-Field. */
  aoe?: boolean;
  elite?: boolean;
  boss?: boolean;
  /** Elemento al que cambia al bajar del 50% de vida. */
  phaseElement?: Element;
  /** Habilidad especial (ver combat.ts, enemyAI). */
  ability?: EnemyAbility;
  /** Tribu a la que pertenece. */
  tribe?: string;
  /** Descripción de su habilidad (enciclopedia). */
  desc?: string;
}

export type EnemyAbility =
  | 'ruina'
  | 'maquinaria'
  | 'espectro'
  | 'sucesor'
  | 'senor'
  | 'mago'
  | 'lector'
  | 'mitachurl'
  | 'bautista'
  | 'cria'
  | 'geovishap'
  | 'primigenio'
  | 'azdaha'
  | 'slime'
  | 'fantasmal'
  | 'oceanida'
  | 'iridiscente'
  | 'criaAcechador'
  | 'acechador'
  | 'rey'
  | 'fatuiElite'
  | 'raskolnikov';

/** Estadísticas antes de la inflación del Plano. Edita aquí para balancear. */
export const ENEMIES: Record<string, EnemyDef> = {
  slimeHydro: {
    id: 'slimeHydro',
    name: 'Slime Hydro',
    hp: 220,
    atk: 7,
    def: 10,
    interval: 2,
    element: 'Hydro',
  },
  slimePyro: {
    id: 'slimePyro',
    name: 'Slime Pyro',
    hp: 220,
    atk: 7,
    def: 10,
    interval: 2,
    element: 'Pyro',
  },
  hilichurl: {
    id: 'hilichurl',
    name: 'Hilichurl',
    hp: 420,
    atk: 9,
    def: 15,
    interval: 1.6,
  },
  samachurl: {
    id: 'samachurl',
    name: 'Samachurl',
    hp: 360,
    atk: 8,
    def: 10,
    interval: 2.2,
    element: 'Dendro',
  },
  mitachurl: {
    id: 'mitachurl',
    name: 'Mitachurl',
    hp: 2000,
    atk: 18,
    def: 30,
    interval: 2.2,
    elite: true,
  },
  oceanid: {
    id: 'oceanid',
    name: 'Oceánida',
    hp: 6500,
    atk: 16,
    def: 25,
    interval: 2,
    element: 'Hydro',
    aoe: true,
    boss: true,
  },

  fatui: {
    id: 'fatui',
    name: 'Tirador Fatui',
    hp: 850,
    atk: 16,
    def: 25,
    interval: 1.5,
    element: 'Electro',
  },
  abyssMage: {
    id: 'abyssMage',
    name: 'Mago del Abismo',
    hp: 750,
    atk: 15,
    def: 20,
    interval: 2,
    element: 'Cryo',
  },
  hoarder: {
    id: 'hoarder',
    name: 'Tesorero',
    hp: 650,
    atk: 13,
    def: 20,
    interval: 1.4,
  },
  herald: {
    id: 'herald',
    name: 'Heraldo del Abismo',
    hp: 3600,
    atk: 26,
    def: 35,
    interval: 2,
    element: 'Hydro',
    elite: true,
  },
  geovishap: {
    id: 'geovishap',
    name: 'Geovishap Primigenio',
    hp: 10000,
    atk: 26,
    def: 40,
    interval: 2.2,
    element: 'Cryo',
    aoe: true,
    boss: true,
  },

  ruinHunter: {
    id: 'ruinHunter',
    name: 'Cazador de las Ruinas',
    hp: 1500,
    atk: 24,
    def: 40,
    interval: 2,
  },
  lector: {
    id: 'lector',
    name: 'Lector del Abismo',
    hp: 1400,
    atk: 22,
    def: 30,
    interval: 2,
    element: 'Electro',
  },
  lawachurl: {
    id: 'lawachurl',
    name: 'Lawachurl',
    hp: 2000,
    atk: 28,
    def: 40,
    interval: 2.4,
    element: 'Geo',
  },
  ruinGuard: {
    id: 'ruinGuard',
    name: 'Guardián de las Ruinas',
    hp: 6000,
    atk: 34,
    def: 50,
    interval: 2.4,
    elite: true,
  },
  azhdaha: {
    id: 'azhdaha',
    name: 'Azhdaha',
    hp: 17000,
    atk: 36,
    def: 50,
    interval: 2.4,
    element: 'Geo',
    phaseElement: 'Pyro',
    aoe: true,
    boss: true,
  },
};

/** Enemigos de las tribus (vida/ataque/defensa base, antes de la escala del Plano). */
export const TRIBE_ENEMIES: Record<string, EnemyDef> = {
  // Orden del Abismo
  t_mago: {
    id: 't_mago',
    name: 'Mago del Abismo',
    hp: 750,
    atk: 15,
    def: 20,
    interval: 2,
    ability: 'mago',
    desc: 'Empieza con un escudo Hydro, Pyro, Cryo o Electro al azar (60% de su vida) y ataca con ese elemento. El escudo absorbe el daño y se rompe con reacciones elementales.',
  },
  t_hilichurl: { id: 't_hilichurl', name: 'Hilichurl', hp: 420, atk: 9, def: 15, interval: 1.6, desc: 'Enemigo común cuerpo a cuerpo.' },
  t_lector: {
    id: 't_lector',
    name: 'Lector del Abismo',
    hp: 1400,
    atk: 22,
    def: 30,
    interval: 2,
    elite: true,
    ability: 'lector',
    desc: 'Empieza con Hydro, Electro o Pyro. Al llegar al 20% de vida crea un escudo de su elemento igual al 80% de su vida; al romperlo queda debilitado: aturdido 8 s y recibe +20% de daño.',
  },
  t_mitachurl: {
    id: 't_mitachurl',
    name: 'Mitachurl',
    hp: 2000,
    atk: 18,
    def: 30,
    interval: 2.2,
    elite: true,
    ability: 'mitachurl',
    desc: 'Su escudo reduce el daño un 20% hasta recibir daño igual a su vida máxima.',
  },
  t_bautista: {
    id: 't_bautista',
    name: 'Bautista Sacrílego',
    hp: 10000,
    atk: 35,
    def: 35,
    interval: 2,
    boss: true,
    ability: 'bautista',
    desc: 'Representa 3 elementos al azar. A los 3 s asume el primero, ataca con él y crea un escudo que absorbe 15 golpes; al romperlo queda aturdido 5 s y pasa al siguiente. Con los 3 escudos rotos queda aturdido 10 s y recibe +30% de daño. Si un escudo dura 15 s, hace un golpe en área (250%) y reinicia el ciclo.',
  },
  // Dragones de la Tierra
  t_cria: {
    id: 't_cria',
    name: 'Cría de Geovishap',
    hp: 500,
    atk: 15,
    def: 30,
    interval: 1.1,
    element: 'Geo',
    ability: 'cria',
    desc: 'Ataca rápido. Muy débil contra escudos: hace la mitad de daño a personajes con escudo.',
  },
  t_geovishap: {
    id: 't_geovishap',
    name: 'Geovishap',
    hp: 800,
    atk: 20,
    def: 30,
    interval: 2,
    element: 'Geo',
    ability: 'geovishap',
    desc: 'Al llegar al 70% de vida absorbe Cryo, Electro, Pyro o Hydro y ataca con ese elemento el resto del combate.',
  },
  t_primigenio: {
    id: 't_primigenio',
    name: 'Geovishap Primigenio',
    hp: 1500,
    atk: 22,
    def: 30,
    interval: 2.2,
    elite: true,
    ability: 'primigenio',
    desc: 'Empieza con Cryo, Electro, Pyro o Hydro. Cada 15 s golpea la tierra (200% en área); si algún personaje On-Field tiene escudo, el golpe se interrumpe y él pierde el 5% de su vida máxima.',
  },
  t_azdaha: {
    id: 't_azdaha',
    name: 'Azhdaha',
    hp: 11500,
    atk: 25,
    def: 40,
    interval: 2.4,
    element: 'Geo',
    aoe: true,
    boss: true,
    ability: 'azdaha',
    desc: 'Siempre ataca en área con daño Geo. Al bajar al 50% de vida cambia a Cryo, Electro, Pyro o Hydro.',
  },
  // Orden Elemental
  t_slime: {
    id: 't_slime',
    name: 'Slime',
    hp: 500,
    atk: 15,
    def: 10,
    interval: 2,
    ability: 'slime',
    desc: 'Siempre en masa. Cada uno es de un elemento al azar: Anemo, Geo, Pyro, Hydro, Electro, Cryo o Dendro.',
  },
  t_fantasmal: {
    id: 't_fantasmal',
    name: 'Fantasmal de Agua',
    hp: 1200,
    atk: 25,
    def: 20,
    interval: 2,
    element: 'Hydro',
    elite: true,
    ability: 'fantasmal',
    desc: 'Siempre afectado por Hydro y no se puede congelar. Cada 10 s acelera su flujo: +20% de daño durante 5 s.',
  },
  t_oceanida: {
    id: 't_oceanida',
    name: 'Oceánida',
    hp: 8000,
    atk: 25,
    def: 30,
    interval: 2,
    element: 'Hydro',
    boss: true,
    ability: 'oceanida',
    desc: 'Siempre afectada por Hydro y no se puede congelar. Por cada 20% de vida perdido invoca agua que ataca cada 2 s con el 50% de su daño hasta el final del combate.',
  },
  t_iridiscente: {
    id: 't_iridiscente',
    name: 'Slime Iridiscente',
    hp: 7000,
    atk: 40,
    def: 20,
    interval: 2.2,
    boss: true,
    ability: 'iridiscente',
    desc: 'Cada 7,5 s rota a otro elemento y es inmune a él. Si rota al elemento de personajes de tu equipo, reinicia sus enfriamientos y les hace 110% de daño.',
  },
  // Bestias Abisales
  t_cria_acechador: {
    id: 't_cria_acechador',
    name: 'Cría de Acechador',
    hp: 800,
    atk: 10,
    def: 20,
    interval: 1.6,
    ability: 'criaAcechador',
    desc: 'Hace daño Electro o Geo. Marca al personaje que ataca: 1% de su vida máxima por segundo durante 4 s. Cualquier curación quita la marca.',
  },
  t_acechador: {
    id: 't_acechador',
    name: 'Acechador',
    hp: 1200,
    atk: 15,
    def: 25,
    interval: 1.8,
    elite: true,
    ability: 'acechador',
    desc: 'Hace daño Electro o Geo. Su marca quita el 3% de la vida máxima por segundo durante 4 s; cualquier curación la quita. 20% de evadir ataques.',
  },
  t_rey: {
    id: 't_rey',
    name: 'Rey Acechador Dorado',
    hp: 9000,
    atk: 15,
    def: 30,
    interval: 2,
    element: 'Geo',
    aoe: true,
    boss: true,
    ability: 'rey',
    desc: 'Ataca a todos con daño Geo y los marca (1% de vida por segundo durante 5 s). 20% de evadir. Al llegar al 50% de vida evade todo durante 10 s y luego queda aturdido 15 s, recibiendo +20% de daño.',
  },
  // Escuadrón Fatui
  t_soldado: { id: 't_soldado', name: 'Soldado Fatui', hp: 600, atk: 15, def: 20, interval: 1.6, desc: 'Siempre en masa.' },
  t_martillero: {
    id: 't_martillero',
    name: 'Martillero Fatui',
    hp: 1750,
    atk: 20,
    def: 15,
    interval: 2,
    element: 'Electro',
    elite: true,
    ability: 'fatuiElite',
    desc: 'Ataca con Electro. A los 10 s crea un escudo Electro que reduce su daño recibido un 30% y se rompe con reacciones; al romperse queda aturdido 10 s y recibe +10% de daño.',
  },
  t_escopetero: {
    id: 't_escopetero',
    name: 'Escopetero Fatui',
    hp: 1750,
    atk: 20,
    def: 15,
    interval: 2,
    element: 'Pyro',
    elite: true,
    ability: 'fatuiElite',
    desc: 'Igual que el Martillero, con Pyro.',
  },
  t_boxeador: {
    id: 't_boxeador',
    name: 'Boxeador Fatui',
    hp: 1750,
    atk: 20,
    def: 15,
    interval: 2,
    element: 'Anemo',
    elite: true,
    ability: 'fatuiElite',
    desc: 'Igual que el Martillero, con Anemo (su escudo se rompe con golpes de otros elementos).',
  },
  t_conjurador: {
    id: 't_conjurador',
    name: 'Conjurador Fatui',
    hp: 1750,
    atk: 20,
    def: 15,
    interval: 2,
    element: 'Geo',
    elite: true,
    ability: 'fatuiElite',
    desc: 'Igual que el Martillero, con Geo (su escudo se rompe con golpes de otros elementos).',
  },
  t_raskolnikov: {
    id: 't_raskolnikov',
    name: 'Raskolnikov',
    hp: 10000,
    atk: 35,
    def: 10,
    interval: 2,
    element: 'Pyro',
    boss: true,
    ability: 'raskolnikov',
    desc: 'Ataca con Pyro. A los 15 s deja de atacar y canaliza durante 30 s un escudo Electro de 3 cargas (cada reacción quita una); mientras canaliza lanza rayos Electro a personajes al azar. Si rompes el escudo queda aturdido 10 s.',
  },
  // Maquinarias del Pasado
  t_destructor: {
    id: 't_destructor',
    name: 'Destructor de las Ruinas',
    hp: 3000,
    atk: 40,
    def: 10,
    interval: 2.2,
    ability: 'ruina',
    desc: 'Cada golpe de un personaje tiene 5% de aturdirlo 5 s; aturdido recibe +20% de daño.',
  },
  t_defensor: {
    id: 't_defensor',
    name: 'Defensor de las Ruinas',
    hp: 4000,
    atk: 10,
    def: 40,
    interval: 2.2,
    ability: 'ruina',
    desc: 'Cada golpe de un personaje tiene 5% de aturdirlo 5 s; aturdido recibe +20% de daño.',
  },
  t_explorador: {
    id: 't_explorador',
    name: 'Explorador de las Ruinas',
    hp: 3000,
    atk: 25,
    def: 25,
    interval: 2,
    ability: 'ruina',
    desc: 'Cada golpe de un personaje tiene 5% de aturdirlo 5 s; aturdido recibe +20% de daño.',
  },
  t_guardian: {
    id: 't_guardian',
    name: 'Guardián de las Ruinas',
    hp: 8000,
    atk: 25,
    def: 25,
    interval: 2.4,
    elite: true,
    ability: 'ruina',
    desc: 'Cada golpe de un personaje tiene 5% de aturdirlo 5 s; aturdido recibe +20% de daño.',
  },
  t_maquinaria: {
    id: 't_maquinaria',
    name: 'Maquinaria Eterna',
    hp: 6000,
    atk: 25,
    def: 25,
    interval: 2.4,
    aoe: true,
    boss: true,
    ability: 'maquinaria',
    desc: 'Fase 1 (6000 de vida): sus ataques golpean a todos los personajes. Fase 2 (8000 de vida): se vuelve inmune, deja de atacar e invoca un Destructor, un Defensor y un Explorador de las Ruinas con la mitad de sus estadísticas; los personajes atacan primero a las invocaciones. Al derrotar a las tres pierde la inmunidad, queda aturdido 10 s recibiendo +20% de daño y vuelve a atacar.',
  },
  // Bestias Lunares
  t_espectro: {
    id: 't_espectro',
    name: 'Espectro Elemental',
    hp: 1200,
    atk: 10,
    def: 20,
    interval: 2,
    ability: 'espectro',
    desc: 'Siempre en masa. Al empezar toma un elemento al azar (Electro, Hydro, Dendro, Cryo, Pyro, Geo o Anemo). Al ser derrotado explota y hace 120% de daño a todos los personajes On-Field.',
  },
  t_sucesor: {
    id: 't_sucesor',
    name: 'Sucesor Nocheescarcha',
    hp: 4000,
    atk: 40,
    def: 30,
    interval: 2.2,
    elite: true,
    ability: 'sucesor',
    desc: 'Al empezar toma un elemento al azar y es inmune a él. Recibe 20% menos daño de los personajes. Las reacciones lunares ignoran su inmunidad y su reducción, y le hacen 20% más de daño.',
  },
  t_senor: {
    id: 't_senor',
    name: 'Señor Nocheescarcha',
    hp: 11000,
    atk: 30,
    def: 30,
    interval: 2.4,
    aoe: true,
    boss: true,
    ability: 'senor',
    desc: 'Ataca a todos los personajes. Cada 20 s crea un escudo de 8 cargas que reduce su daño recibido un 10%; solo las reacciones lunares le quitan cargas (sigue recibiendo daño en su vida). Al romperlo queda aturdido 10 s y recibe +30% de daño. Si el escudo sigue en pie a los 20 s, golpea a todos los personajes con 170% de daño y crea otro.',
  },
};

export interface Tribe {
  id: string;
  name: string;
  desc: string;
  commons: string[];
  elites: string[];
  bosses: string[];
  /** Siempre aparecen en masa: un enemigo común más por combate. */
  mass?: boolean;
  /** Ajuste de vida de los comunes y élites de la tribu para igualar su dificultad con las demás. */
  hpScale?: number;
}

export const TRIBES: Tribe[] = [
  {
    id: 'abismo',
    name: 'Orden del Abismo',
    desc: 'Magos con escudos elementales, Lectores y Mitachurls; jefe: Bautista Sacrílego.',
    commons: ['t_mago', 't_hilichurl'],
    elites: ['t_lector', 't_mitachurl'],
    bosses: ['t_bautista'],
  },
  {
    id: 'dragones',
    name: 'Dragones de la Tierra',
    desc: 'Geovishaps que absorben elementos y Primigenios que golpean la tierra; jefe: Azhdaha.',
    commons: ['t_cria', 't_geovishap'],
    elites: ['t_primigenio'],
    bosses: ['t_azdaha'],
  },
  {
    id: 'elemental',
    name: 'Orden Elemental',
    desc: 'Masas de Slimes de todos los elementos y Fantasmales de Agua; jefe: Oceánida.',
    commons: ['t_slime'],
    elites: ['t_fantasmal'],
    bosses: ['t_oceanida'],
    mass: true,
  },
  {
    id: 'bestias',
    name: 'Bestias Abisales',
    desc: 'Acechadores que marcan y evaden; jefe: Rey Acechador Dorado.',
    commons: ['t_mago', 't_cria_acechador'],
    elites: ['t_acechador'],
    bosses: ['t_rey'],
  },
  {
    id: 'fatui',
    name: 'Escuadrón Fatui',
    desc: 'Masas de soldados y élites con escudos elementales; jefe: Raskolnikov.',
    commons: ['t_soldado'],
    elites: ['t_martillero', 't_escopetero', 't_boxeador', 't_conjurador'],
    bosses: ['t_raskolnikov'],
    mass: true,
  },
  {
    id: 'ruinas',
    name: 'Maquinarias del Pasado',
    desc: 'Máquinas de las Ruinas que pueden quedar aturdidas al golpearlas; jefe: Maquinaria Eterna, que se vuelve inmune e invoca a sus tres máquinas.',
    commons: ['t_destructor', 't_defensor', 't_explorador'],
    elites: ['t_guardian'],
    bosses: ['t_maquinaria'],
    hpScale: 0.3,
  },
  {
    id: 'lunares',
    name: 'Bestias Lunares',
    desc: 'Masas de Espectros que explotan al morir y Sucesores inmunes a su elemento; jefe: Señor Nocheescarcha. Las reacciones lunares son la clave.',
    commons: ['t_espectro'],
    elites: ['t_sucesor'],
    bosses: ['t_senor'],
    mass: true,
    hpScale: 0.3,
  },
];
export const TRIBE_BY_ID: Record<string, Tribe> = Object.fromEntries(TRIBES.map((t) => [t.id, t]));

/** Escala de vida y ataque por tipo de enemigo y Plano (para que cualquier tribu sirva en cualquier Plano). */
export const TRIBE_SCALE = {
  common: { hp: [0.65, 0.9, 1.7], atk: [0.7, 0.95, 1.35] },
  elite: { hp: [1.3, 2.3, 3.8], atk: [0.9, 1.2, 1.6] },
  boss: { hp: [0.7, 1.05, 1.75], atk: [0.55, 0.8, 1.05] },
};

/** Generador pequeño y determinista para armar los encuentros de una partida. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Elige 3 tribus distintas para los 3 Planos de una partida. */
export function rollTribes(seed: number): string[] {
  const r = seeded(seed * 7919 + 17);
  const ids = TRIBES.map((t) => t.id);
  const out: string[] = [];
  while (out.length < 3) out.push(ids.splice(Math.floor(r() * ids.length), 1)[0]);
  return out;
}

/** Enemigos de un nodo según la tribu del Plano. */
function tribeEncounter(node: number, tribeId: string, seed: number): EnemyDef[] {
  const { plane, index, type } = nodeInfo(node);
  const tribe = TRIBE_BY_ID[tribeId] ?? TRIBES[0];
  const r = seeded(seed * 131 + node * 977 + 3);
  const pick = (ids: string[]) => ids[Math.floor(r() * ids.length)];
  const hs = tribe.hpScale ?? 1;
  const scale = (id: string, role: 'common' | 'elite' | 'boss') =>
    ({ ...TRIBE_ENEMIES[id], hp: TRIBE_ENEMIES[id].hp * (id === 't_hilichurl' || role === 'boss' ? 1 : hs), _role: role }) as EnemyDef & { _role: string };
  if (type === 'jefe') return [scale(pick(tribe.bosses), 'boss')];
  if (type === 'elite') return [0, 1].map(() => scale(pick(tribe.elites), 'elite'));
  // Recompensa: siempre 2 Hilichurls débiles, sea cual sea la tribu del plano.
  if (type === 'recompensa') return [0, 1].map(() => scale('t_hilichurl', 'common'));
  // Combate: 3 o 4 comunes, uno más si la tribu va en masa.
  const nth = MAP[plane].slice(0, index).filter((t) => t === 'combate').length;
  const count = 3 + Math.min(1, nth) + (tribe.mass ? 1 : 0);
  return Array.from({ length: count }, () => scale(pick(tribe.commons), 'common'));
}

/** Enemigos de cada nodo: [plano][nodo]. */
const ENCOUNTERS: string[][][] = [
  [
    ['slimeHydro', 'slimePyro'],
    ['slimeHydro', 'slimePyro', 'slimeHydro'],
    ['hilichurl', 'hilichurl', 'hilichurl'],
    ['hilichurl', 'hilichurl', 'samachurl', 'hilichurl'],
    ['mitachurl', 'mitachurl'],
    ['oceanid'],
  ],
  [
    ['slimeHydro', 'slimePyro', 'hilichurl'],
    ['hoarder', 'hoarder', 'fatui'],
    ['fatui', 'abyssMage', 'hoarder'],
    ['fatui', 'fatui', 'abyssMage', 'abyssMage'],
    ['herald', 'herald'],
    ['geovishap'],
  ],
  [
    ['ruinHunter', 'lector'],
    ['lawachurl', 'lector', 'ruinHunter'],
    ['ruinHunter', 'ruinHunter', 'lector', 'lawachurl'],
    ['ruinGuard', 'ruinGuard'],
    ['slimePyro', 'slimeHydro', 'hilichurl', 'hilichurl'],
    ['azhdaha'],
  ],
];

export function nodeInfo(node: number): {
  plane: number;
  index: number;
  type: NodeType;
  label: string;
} {
  const plane = Math.floor(node / 6);
  const index = node % 6;
  return {
    plane,
    index,
    type: MAP[plane][index],
    label: `${plane + 1}-${index + 1}`,
  };
}

/**
 * Enemigos de un nodo, ya escalados. Con `tribe` usa las tribus (partidas reales); sin ella,
 * los encuentros fijos de prueba.
 */
export function encounterFor(node: number, madness = false, tribe?: string, seed = 0): EnemyDef[] {
  const { plane, index } = nodeInfo(node);
  const k = PLANE_INFLATION[plane] * (madness ? MADNESS_MULT : 1);
  if (tribe) {
    return tribeEncounter(node, tribe, seed).map((e) => {
      const role = (e as EnemyDef & { _role: 'common' | 'elite' | 'boss' })._role;
      const sc = TRIBE_SCALE[role];
      const { _role, ...def } = e as EnemyDef & { _role: string };
      void _role;
      return {
        ...def,
        tribe,
        hp: Math.round(def.hp * k * ENEMY_HP_TUNING[plane] * sc.hp[plane]),
        atk: Math.round(def.atk * k * ENEMY_ATK_TUNING[plane] * sc.atk[plane] * 10) / 10,
      };
    });
  }
  return ENCOUNTERS[plane][index].map((id) => {
    const e = ENEMIES[id];
    return {
      ...e,
      hp: Math.round(e.hp * k * ENEMY_HP_TUNING[plane]),
      atk: Math.round(e.atk * k * ENEMY_ATK_TUNING[plane] * 10) / 10,
    };
  });
}
