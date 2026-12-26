export type Element = 'Pyro' | 'Hydro' | 'Anemo' | 'Electro' | 'Dendro' | 'Cryo' | 'Geo';
export type Role = 'dano' | 'soporte' | 'offfield';
export type Rarity = 1 | 2 | 3 | 4 | 5;
export type Tier = 1 | 2 | 3;
export type Zone = 'on' | 'off';

export interface CharacterDef {
  id: string;
  name: string;
  rarity: Rarity;
  region: string;
  element: Element;
  role: Role;
  /** Zonas donde puede usar sus habilidades. Fuera de ellas no usa habilidades. */
  zones: Zone[];
  bonds: string[];
  /** skillName/burstName: nombre oficial de la habilidad en el juego. */
  kit: {
    skill?: string;
    burst?: string;
    passive?: string;
    skillName?: string;
    burstName?: string;
  };
  /** 'bond' = no sale en la tienda; solo se obtiene por un lazo. */
  obtain?: 'shop' | 'bond';
  /** Maestría Elemental base propia (si no, la común). */
  baseEm?: number;
  /** Ataque base propio (reemplaza el de su rareza y rol). */
  baseAtk?: number;
}

/** Una copia (o fusión de copias) de un personaje que posee el jugador. */
export interface Unit {
  uid: number;
  charId: string;
  tier: Tier;
  /** Estrellas actuales si crecen (Mavuika). */
  stars?: Rarity;
  /** Combates acumulados para la siguiente estrella. */
  growth?: number;
  /** Bloqueada (Ineffa en reparación): no se vende, no entra al equipo ni se fusiona. */
  locked?: boolean;
}

export interface FieldSlot {
  uid: number;
  zone: Zone;
}

export type NodeType = 'recompensa' | 'combate' | 'elite' | 'jefe';

export type Phase = 'shop' | 'ley' | 'combat' | 'result' | 'gameover' | 'victory';

export interface NodeOutcome {
  won: boolean;
  completion: number; // 0..1
  damageTaken: number;
  moraGained: number;
  moraBreakdown: { label: string; amount: number }[];
  extra: string[]; // mensajes de recompensas
}

export interface GameState {
  seed: number;
  rngState: number;
  nextUid: number;
  node: number; // 0..17
  phase: Phase;
  hp: number;
  mora: number;
  level: number; // 1..6
  xp: number; // XP dentro del nivel actual
  freeRefreshes: number;
  units: Record<number, Unit>;
  bench: number[]; // uids
  field: FieldSlot[];
  shop: (string | null)[];
  shopLocked: boolean;
  pool: Record<string, number>; // copias restantes por personaje
  winStreak: number;
  lossStreak: number;
  adeptusChoice: string | null;
  /** Nodos con Locura (índices 0..17). */
  madness: number[];
  lastOutcome: NodeOutcome | null;
  log: string[];
  /** Vida máxima del jugador (Revitalización la sube). */
  maxHp: number;
  /** Líneas Ley elegidas (ids de leylines.ts). */
  leyLines: string[];
  /** Opciones de Líneas Ley que se están ofreciendo (fase 'ley'). */
  leyOffer: { id: string; rarity: 'comun' | 'raro' | 'legendario'; free?: boolean }[] | null;
  /** Aumento acumulado de ataque, defensa y vida de los enemigos. */
  enemyBuff: number;
  /** Medallas en el inventario (id del lazo). */
  medals: string[];
  /** Martillos de Herrero. */
  hammers: number;
  /** Equipamiento por unidad (uid → id del lazo de la medalla). */
  equipment: Record<number, string>;
  /** Contadores para Líneas Ley y misiones. */
  run: RunCounters;
  guild: GuildState;
  /** Comisión de copia del Gremio pendiente de elegir. */
  commission: { options: string[]; premium: boolean } | null;
  /** Comisiones de copia del Gremio en el inventario: se usan sobre un personaje propio. */
  commissions: ('normal' | 'premium')[];
  /** Tribu enemiga de cada Plano (se ve desde el inicio). */
  tribes: string[];
  /** Sumeru: puntos de Calificación y grado (0..10). */
  sumeru: { points: number; grade: number };
  /** Diplomas de Egreso (suben a Tier 3 a un personaje de Sumeru). */
  diplomas: number;
  /** Yokai: elegido, Plano en que se cambió y bono acumulado por unidad. */
  yokai: {
    choice: number | null;
    changedPlane: number;
    stacks: Record<number, number>;
    bonus: number;
  };
  /** Iudex: vida extra permanente de Neuvillette (fracción, máx. 0,4). */
  iudex: number;
  /** Rescate a Kusanali: combates con los tres juntos y si ya llegó Nahida. */
  rescate: { combats: number; given: boolean };
  /** Hexerei: los 2 elegidos (uid). */
  hexerei: number[];
  /** Autoridad Tri-Lunar: aliado bendecido en este nodo. */
  triLunar: { uid: number; node: number } | null;
  /** Nefer en empate: lazo elegido. */
  neferChoice: 'sumeru' | 'nodkrai';
  /** Personajes que ya salen en la tienda aunque normalmente no (Mavuika 5★). */
  unlocked: string[];
  /** Tier de cada espacio de la tienda (Herencia de la Luna Carmesí da Tier 2). */
  shopTier: number[];
  /** Bendiciones lunares de Columbina. */
  blessing: {
    /** Bendiciones en la tienda ahora. */
    offer: string[];
    boughtThisNode: boolean;
    /** Compradas en esta partida (no se repiten). */
    bought: string[];
    /** Tier de Columbina si participó en el último combate (0 = no participó). */
    columbinaTier: number;
    /** Efectos pendientes para el siguiente combate. */
    animal: boolean;
    kuutar: boolean;
    carmesi: boolean;
  };
  /** Bonos permanentes por unidad (Ofrendas de Kuutar): fracción de ataque, defensa y vida. */
  unitBonus: Record<number, number>;
  /** Bonos permanentes por unidad (Profesora, Mecánica): ataque, defensa, prob. y daño crítico. */
  unitStats: Record<number, { atk?: number; def?: number; cr?: number; cd?: number }>;
  /** Región elegida por el Viajero. */
  viajeroRegion: string;
  /** Furina: modo de Mascarada y racha de victorias con Fontaine 3+. */
  furina: { mode: 'pneuma' | 'ousia'; streak: number; given: boolean };
  /** Profesora (Skirk): estudiante, entrenamiento y progreso. */
  profesora: {
    student: number | null;
    training: string;
    progress: number;
    completed: number;
    changedAt: number;
  };
  /** Mecánica (Sandrone): asignatura de Fagio. */
  mecanica: string;
  /** Pociones de Sucrose en el inventario y las tomadas en este nodo (uid → poción). */
  potions: string[];
  potionUsed: Record<number, string>;
  /** Arlecchino ya llegó (Mellizos Mágicos). */
  arlecchinoGiven: boolean;
  /** Objetos en el inventario (ids de items.ts). */
  items: string[];
  /** Objetos equipados por unidad (máx. 3). */
  unitItems: Record<number, string[]>;
}

export interface RunCounters {
  moraOnXp: number;
  moraOnRefresh: number;
  spentThisNode: boolean;
  refreshedWithMoraThisNode: boolean;
  /** Riqueza: nodos seguidos sin usar Mora (−1 = inactiva). */
  riqueza: number;
  largoPlazoPaid: boolean;
  /** Alquimia++: nodos que faltan para Albedo (−1 = inactiva). */
  alquimiaLeft: number;
  dice: boolean;
  /** Planos en los que ya se dio un 5★ gratis por comisión premium. */
  premium5Planes: number[];
  /** Xavier: nodos para el siguiente personaje de Fontaine (−1 = inactiva). */
  xavierLeft?: number;
  /** Refuerzos Poderosos: el próximo 4★ comprado llega en Tier 2. */
  refuerzos?: boolean;
  /** Taller de Krumkake: nodos para construir a Ineffa (−1 = inactiva). */
  krumkakeLeft?: number;
  /** Algoritmo de Existencia: nodos para recibir a Columbina (−1 = inactiva). */
  algoritmoLeft?: number;
  /** Visión / Visión+: nodos para la elección extra de Líneas Ley. */
  visionLeft?: number;
  vision2Left?: number;
  /** Elecciones de Líneas Ley pendientes (de Visión), sin subir la dificultad. */
  pendingLey?: ('raro' | 'legendario')[];
  /** Irminsul: refrescadas de la oferta de Líneas Ley actual. */
  leyRefreshes?: number;
  /** "Lock-In" y Patriotidad: refrescadas en este nodo. */
  refreshesThisNode?: number;
  lockinUsedNode?: number;
  /** Carassius Auratus: Planos iniciados desde que se obtuvo. */
  carassius?: number;
  /** Tour de Nod Krai: nodo en que se obtuvo. */
  tourNode?: number;
  segundaUsed?: boolean;
  narcisoDone?: boolean;
  /** Cámara de los Secretos: combates de Jahoda (−1 = ya llegó Nefer). */
  camaraFights?: number;
  /** Carrera Armamentista: nodos para el siguiente objeto. */
  carreraLeft?: number;
  /** Contrato con Dori: los objetos del Plano 3 ya se dieron. */
  doriDone?: boolean;
}

export interface GuildState {
  /** Misiones elegidas (una por escalón) con su progreso desde que se eligieron. */
  missions: Record<
    string,
    {
      baseXpMora: number;
      baseRefreshMora: number;
      wins: number;
      noMoraNodes: number;
      noRefreshNodes: number;
    }
  >;
  /** Misiones completadas. */
  done: string[];
}
