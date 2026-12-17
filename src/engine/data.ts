import raw from "../data/characters.json";
import type { CharacterDef, Rarity } from "./types";

export const CHARACTERS: CharacterDef[] = raw as CharacterDef[];
export const CHAR_BY_ID: Record<string, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
);

/** Personajes de esa rareza que salen en la tienda y en recompensas al azar. */
export function charsOfRarity(rarity: Rarity): CharacterDef[] {
  return CHARACTERS.filter((c) => c.rarity === rarity && c.obtain !== "bond");
}

export function getChar(id: string): CharacterDef {
  const c = CHAR_BY_ID[id];
  if (!c) throw new Error(`Personaje desconocido: ${id}`);
  return c;
}
