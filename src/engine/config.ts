import type { NodeType, Rarity, Role, Tier } from "./types";

/**
 * Todos los números del diseño en un solo lugar.
 * Cambia estos valores para balancear el juego sin tocar la lógica.
 */

export const START_HP = 100;
export const START_MORA = 5;

// --- Progresión ---
/**
 * XP para pasar del nivel N al N+1 (índice 0 = de nivel 1 a 2).
 * Se empieza en nivel 1 con 0 XP. Para llegar a nivel 2 hacen falta 4, a nivel 3 hacen falta 12, a nivel 4 40, a nivel 5 52 y a nivel 6 72.
 */
export const XP_TO_LEVEL = [4, 12, 40, 52, 72];
export const MAX_LEVEL = 6;
export const XP_PER_NODE = 2;
export const XP_BUY_AMOUNT = 4;
export const XP_BUY_COST = 4;
/** Personajes en campo por nivel (índice 0 = nivel 1). */
export const FIELD_SIZE = [1, 2, 2, 3, 3, 4];
export const BENCH_SIZE = 10;

// --- Tienda ---
export const SHOP_SIZE = 5;
export const REFRESH_COST = 2;
export const MAX_FREE_REFRESHES = 10;
/** Probabilidad de cada rareza por nivel (índice 0 = nivel 1), en %. */
export const SHOP_ODDS: number[][] = [
  [100, 0, 0, 0, 0],
  [75, 20, 5, 0, 0],
  [60, 30, 10, 0, 0],
  [40, 35, 20, 5, 0],
  [20, 25, 30, 15, 10],
  [10, 15, 20, 35, 20],
];
export const POOL_COPIES: Record<Rarity, number> = {
  1: 18,
  2: 15,
  3: 12,
  4: 10,
  5: 6,
};
export const COST: Record<Rarity, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };

// --- Tiers ---
/** Copias iguales para subir un Tier. Tier 3 = 9 copias en total, para todas las rarezas. */
export const COPIES_TO_MERGE = (_rarity: Rarity) => 3;
export const TIER_MULT: Record<Tier, number> = { 1: 1, 2: 1.7, 3: 2.8 };

// --- Economía por nodo ---
export const MORA_PER_NODE = 5;
export const MORA_WIN = 2;
export const WIN_STREAK_BONUS = (streak: number) =>
  streak >= 6 ? 3 : streak >= 4 ? 2 : streak >= 2 ? 1 : 0;
export const LOSS_STREAK_BONUS = (streak: number) =>
  streak >= 4 ? 2 : streak >= 2 ? 1 : 0;
export const INTEREST = (mora: number) => Math.min(3, Math.floor(mora / 10));

// --- Mapa ---
export const MAP: NodeType[][] = [
  ["recompensa", "recompensa", "combate", "combate", "elite", "jefe"],
  ["recompensa", "combate", "combate", "combate", "elite", "jefe"],
  ["combate", "combate", "combate", "elite", "recompensa", "jefe"],
];
export const PLANE_INFLATION = [1.3, 1.7, 2.2];
/** Locura: en los Planos 2 y 3, este número de nodos al azar por Plano (nunca de Recompensa)... */
export const MADNESS_NODES_PER_PLANE = 2;
/** ...tienen +75% de vida y ataque. */
export const MADNESS_MULT = 1.75;
/** Ajuste extra de balance sobre las estadísticas de los enemigos (vida, ataque) por Plano. */
export const ENEMY_HP_TUNING = [1, 1.05, 1];
export const ENEMY_ATK_TUNING = [0.9, 0.85, 0.8];
export const NODE_TIME: Record<NodeType, number> = {
  recompensa: 60,
  combate: 60,
  elite: 120,
  jefe: 150,
};
/** Rarezas que puede dar un nodo de Recompensa en cada Plano. */
export const REWARD_RARITIES: Rarity[][] = [
  [1, 2],
  [2, 3],
  [3, 4],
];

// --- Daño al jugador ---
export const DAMAGE_PER_10_PERCENT = 2;
export const LOSS_PENALTY = [5, 10, 15];
export const BOSS_LOSS_PENALTY = [10, 20, 30];

// --- Estadísticas base (Tier 1) ---
export const BASE_STATS: Record<
  Rarity,
  { hp: number; atk: number; def: number }
> = {
  1: { hp: 500, atk: 40, def: 20 },
  2: { hp: 650, atk: 55, def: 25 },
  3: { hp: 850, atk: 75, def: 30 },
  4: { hp: 1200, atk: 110, def: 40 },
  5: { hp: 1500, atk: 145, def: 50 },
};
export const ROLE_MODS: Record<Role, { hp: number; atk: number }> = {
  dano: { hp: 0.9, atk: 1.2 },
  soporte: { hp: 1.15, atk: 0.85 },
  offfield: { hp: 0.9, atk: 1 },
};
export const BASE_CRIT_RATE = 0.25;
export const BASE_EM = 50;
export const BASE_CRIT_DMG = 0.5;

// --- Combate ---
/** Un aliado On-Field que llega a 0 de vida revive con esta fracción de vida... */
export const REVIVE_HP = 0.7;
/** ...y el combate pierde estos segundos. */
export const REVIVE_TIME_PENALTY = 20;
/** Stamina para ataques cargados (Yanfei, Lyney). */
export const STAMINA_MAX = 100;
export const STAMINA_REGEN = 10;
export const CHARGED_COST = 50;
/** Neuvillette: su "ataque" es esta fracción de su vida máxima. */
export const NEUVILLETTE_HP_SCALING = 0.12;

/** Contra élites y jefes, los efectos de % de vida máxima hacen esta fracción. */
export const PERCENT_HP_VS_ELITE = 0.25;
