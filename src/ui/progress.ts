/**
 * Progreso entre partidas para la Enciclopedia: lo que el jugador ya descubrió.
 * Se guarda en el navegador, aparte de la partida en curso.
 */
import * as G from '../engine/game';
import type { GameState } from '../engine/types';

export interface Progress {
  /** Personajes obtenidos alguna vez (hoy la Enciclopedia los muestra todos). */
  chars: string[];
  /** Lazos activados alguna vez (hoy la Enciclopedia los muestra todos). */
  bonds: string[];
  /** Medallas obtenidas alguna vez (id del lazo). */
  medals: string[];
  /** Líneas Ley elegidas alguna vez. */
  ley: string[];
}

const KEY = 'genshin-autobattler-progress-v1';
const empty = (): Progress => ({ chars: [], bonds: [], medals: [], ley: [] });

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...(JSON.parse(raw) as Partial<Progress>) } : empty();
  } catch {
    return empty();
  }
}

function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* el almacenamiento puede no estar disponible */
  }
}

/** Añade al progreso lo que hay en la partida. Devuelve true si se descubrió algo nuevo. */
export function recordProgress(s: GameState): boolean {
  const p = loadProgress();
  let changed = false;
  const add = (list: string[], id: string) => {
    if (!list.includes(id)) {
      list.push(id);
      changed = true;
    }
  };
  for (const u of Object.values(s.units)) add(p.chars, u.charId);
  for (const b of G.currentBonds(s)) if (b.level >= 0) add(p.bonds, b.def.id);
  for (const m of [...(s.medals ?? []), ...Object.values(s.equipment ?? {})]) add(p.medals, m);
  for (const id of s.leyLines ?? []) add(p.ley, id);
  if (changed) saveProgress(p);
  return changed;
}
