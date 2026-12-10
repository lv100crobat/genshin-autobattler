import type { NodeType, Rarity, Role, Tier } from './types';

/**
 * Todos los números del diseño en un solo lugar.
 * Cambia estos valores para balancear el juego sin tocar la lógica.
 */

export const START_HP = 100;
export const START_MORA = 5;

// --- Progresión ---
/** XP para pasar del nivel N al N+1 (índice 0 = nivel 1). */
export const XP_TO_LEVEL = [2, 6, 10, 16, 24];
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
export const POOL_COPIES: Record<Rarity, number> = { 1: 18, 2: 15, 3: 12, 4: 10, 5: 6 };
export const COST: Record<Rarity, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };

// --- Tiers ---
export const COPIES_TO_MERGE = (rarity: Rarity) => (rarity === 5 ? 2 : 3);
export const TIER_MULT: Record<Tier, number> = { 1: 1, 2: 1.7, 3: 2.8 };

// --- Economía por nodo ---
export const MORA_PER_NODE = 5;
export const MORA_WIN = 2;
export const WIN_STREAK_BONUS = (streak: number) => (streak >= 6 ? 3 : streak >= 4 ? 2 : streak >= 2 ? 1 : 0);
export const LOSS_STREAK_BONUS = (streak: number) => (streak >= 4 ? 2 : streak >= 2 ? 1 : 0);
export const INTEREST = (mora: number) => Math.min(3, Math.floor(mora / 10));

// --- Mapa ---
export const MAP: NodeType[][] = [
  ['recompensa', 'recompensa', 'combate', 'combate', 'elite', 'jefe'],
  ['recompensa', 'combate', 'combate', 'combate', 'elite', 'jefe'],
  ['combate', 'combate', 'combate', 'elite', 'recompensa', 'jefe'],
];
export const PLANE_INFLATION = [1.3, 1.7, 2.2];
/** Ajuste extra de balance sobre las estadísticas de los enemigos (vida, ataque) por Plano. */
export const ENEMY_HP_TUNING = [1.3,1.6,1.9];
export const ENEMY_ATK_TUNING = [1.4,1.6,1.9];
export const NODE_TIME: Record<NodeType, number> = { recompensa: 60, combate: 60, elite: 120, jefe: 150 };
/** Rarezas que puede dar un nodo de Recompensa en cada Plano. */
export const REWARD_RARITIES: Rarity[][] = [[1, 2], [2, 3], [3, 4]];

// --- Daño al jugador ---
export const DAMAGE_PER_10_PERCENT = 2;
export const LOSS_PENALTY = [5, 10, 15];
export const BOSS_LOSS_PENALTY = [10, 20, 30];

// --- Estadísticas base (Tier 1) ---
export const BASE_STATS: Record<Rarity, { hp: number; atk: number; def: number }> = {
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
export const BASE_CRIT_RATE = 0.05;
export const BASE_CRIT_DMG = 0.5;

// --- Habilidades por rol ---
export const SKILL_CD: Record<Role, number> = { dano: 6, soporte: 10, offfield: 12 };
export const ENERGY_PER_ATTACK = 5;
export const ENERGY_PER_SKILL = 15;
export const ENERGY_PER_SECOND = 2;
export const BURST_COST = 100;

/** Contra élites y jefes, los efectos de % de vida máxima hacen esta fracción. */
export const PERCENT_HP_VS_ELITE = 0.25;
