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
  kit: { skill?: string; burst?: string; passive?: string; skillName?: string; burstName?: string };
}

/** Una copia (o fusión de copias) de un personaje que posee el jugador. */
export interface Unit {
  uid: number;
  charId: string;
  tier: Tier;
}

export interface FieldSlot {
  uid: number;
  zone: Zone;
}

export type NodeType = 'recompensa' | 'combate' | 'elite' | 'jefe';

export type Phase = 'shop' | 'combat' | 'result' | 'gameover' | 'victory';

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
}
