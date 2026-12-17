/**
 * Bendiciones lunares de Columbina (Autoridad Tri-Lunar).
 * Solo datos y textos: los efectos se aplican en game.ts y combat.ts.
 */

export interface BlessingDef {
  id: string;
  name: string;
  /** Escalón de Columbina que la ofrece (Tier 1, 2 o 3). */
  tier: 1 | 2 | 3;
  cost: number;
  desc: string;
  /** Personajes que da (los que aún no existen en el juego se omiten). */
  gives?: { id: string; tier: 1 | 2 | 3 }[];
}

/** Probabilidad de que aparezca una bendición al tirar la tienda. */
export const BLESSING_CHANCE = 0.1;

export const BLESSINGS: BlessingDef[] = [
  // ---------- Tier 1 ----------
  {
    id: "asamblea",
    name: "Asamblea contra Rerir",
    tier: 1,
    cost: 18,
    desc: "Obtén a Jahoda, Aino, Lauma, Flins, Nefer e Ineffa.",
    gives: ["jahoda", "aino", "lauma", "flins", "nefer", "ineffa"].map(
      (id) => ({ id, tier: 1 as const }),
    ),
  },
  {
    id: "vergel",
    name: "Reposo en el Vergel",
    tier: 1,
    cost: 0,
    desc: "Restaura 2 de vida.",
  },
  {
    id: "devocion",
    name: "Devoción",
    tier: 1,
    cost: 7,
    desc: "Obtén a Lauma en Tier 2.",
    gives: [{ id: "lauma", tier: 2 }],
  },
  {
    id: "kuuhenki",
    name: "Regalos Kuuhenki",
    tier: 1,
    cost: 0,
    desc: "Obtén 1 Mora.",
  },
  {
    id: "animal",
    name: "Comunicación Animal",
    tier: 1,
    cost: 5,
    desc: "En el siguiente combate, el primer aliado cuya vida baje al 20% se restaura al 100% (una vez por combate).",
  },
  {
    id: "kuutar",
    name: "Ofrendas de Kuutar",
    tier: 1,
    cost: 8,
    desc: "Si ganas el siguiente combate, los personajes que participaron ganan para siempre +5% de ataque, defensa y vida.",
  },
  {
    id: "kuuvaki",
    name: "Concentración de Kuuvaki",
    tier: 1,
    cost: 1,
    desc: "Refresca la tienda con personajes de 3★.",
  },
  {
    id: "carmesi",
    name: "Luna Carmesí",
    tier: 1,
    cost: 20,
    desc: "La próxima vez que pierdas un combate, no lo pierdes.",
  },
  // ---------- Tier 2 ----------
  {
    id: "hexerei",
    name: "Alianza Hexerei",
    tier: 2,
    cost: 15,
    desc: "Obtén a Varka, Nicole y Albedo.",
    gives: ["varka", "nicole", "albedo"].map((id) => ({
      id,
      tier: 1 as const,
    })),
  },
  {
    id: "fae",
    name: "Reconocimiento Fae",
    tier: 2,
    cost: 10,
    desc: "Obtén a Flins en Tier 2.",
    gives: [{ id: "flins", tier: 2 }],
  },
  {
    id: "amistad",
    name: "Amistad",
    tier: 2,
    cost: 5,
    desc: "Obtén al Viajero.",
    gives: [{ id: "viajero", tier: 1 }],
  },
  {
    id: "lunaescarcha",
    name: "Principios Lunaescarcha",
    tier: 2,
    cost: 10,
    desc: "Al final de cada combate, restaura 5 de vida.",
  },
  {
    id: "nasha",
    name: "Visita a Nasha Town",
    tier: 2,
    cost: 3,
    desc: "Obtén a Aino, Jahoda y Linnea.",
    gives: ["aino", "jahoda", "linnea"].map((id) => ({ id, tier: 1 as const })),
  },
  {
    id: "herencia",
    name: "Herencia de la Luna Carmesí",
    tier: 2,
    cost: 3,
    desc: "Refresca la tienda con personajes de 4★ en Tier 2.",
  },
  {
    id: "escarchada",
    name: "Autoridad de la Luna Escarchada",
    tier: 2,
    cost: 2,
    desc: "Refresca la tienda con personajes de 5★.",
  },
  // ---------- Tier 3 ----------
  {
    id: "revelacion",
    name: "Revelación de Nombre",
    tier: 3,
    cost: 0,
    desc: "Los bonos de la Autoridad Tri-Lunar se otorgan a todos los miembros del equipo.",
  },
  {
    id: "cancion",
    name: "Canción Lunar",
    tier: 3,
    cost: 0,
    desc: "Todos los miembros del equipo pasan a ser de Nod Krai y obtienen +50% de ataque y defensa y +200 de Maestría Elemental.",
  },
  {
    id: "festival",
    name: "Festival Lunar",
    tier: 3,
    cost: 0,
    desc: "Obtén todos los personajes de Nod Krai en Tier 3 (excepto Columbina).",
  },
  {
    id: "ninkiggia",
    name: "Mensaje de Nin Kiggia",
    tier: 3,
    cost: 0,
    desc: "Obtén 80 Mora y restaura 100 de vida.",
  },
  {
    id: "resplandor",
    name: "Resplandor Ascendente",
    tier: 3,
    cost: 0,
    desc: "El daño de todos los personajes Hydro, Dendro, Electro y Geo sube 50%.",
  },
];

export const BLESSING_BY_ID: Record<string, BlessingDef> = Object.fromEntries(
  BLESSINGS.map((b) => [b.id, b]),
);
