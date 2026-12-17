import {
  ENEMY_ATK_TUNING,
  ENEMY_HP_TUNING,
  MADNESS_MULT,
  MAP,
  PLANE_INFLATION,
} from "./config";
import type { Element, NodeType } from "./types";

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
}

/** Estadísticas antes de la inflación del Plano. Edita aquí para balancear. */
export const ENEMIES: Record<string, EnemyDef> = {
  slimeHydro: {
    id: "slimeHydro",
    name: "Slime Hydro",
    hp: 220,
    atk: 7,
    def: 10,
    interval: 2,
    element: "Hydro",
  },
  slimePyro: {
    id: "slimePyro",
    name: "Slime Pyro",
    hp: 220,
    atk: 7,
    def: 10,
    interval: 2,
    element: "Pyro",
  },
  hilichurl: {
    id: "hilichurl",
    name: "Hilichurl",
    hp: 420,
    atk: 9,
    def: 15,
    interval: 1.6,
  },
  samachurl: {
    id: "samachurl",
    name: "Samachurl",
    hp: 360,
    atk: 8,
    def: 10,
    interval: 2.2,
    element: "Dendro",
  },
  mitachurl: {
    id: "mitachurl",
    name: "Mitachurl",
    hp: 2000,
    atk: 18,
    def: 30,
    interval: 2.2,
    elite: true,
  },
  oceanid: {
    id: "oceanid",
    name: "Oceánida",
    hp: 6500,
    atk: 16,
    def: 25,
    interval: 2,
    element: "Hydro",
    aoe: true,
    boss: true,
  },

  fatui: {
    id: "fatui",
    name: "Tirador Fatui",
    hp: 850,
    atk: 16,
    def: 25,
    interval: 1.5,
    element: "Electro",
  },
  abyssMage: {
    id: "abyssMage",
    name: "Mago del Abismo",
    hp: 750,
    atk: 15,
    def: 20,
    interval: 2,
    element: "Cryo",
  },
  hoarder: {
    id: "hoarder",
    name: "Tesorero",
    hp: 650,
    atk: 13,
    def: 20,
    interval: 1.4,
  },
  herald: {
    id: "herald",
    name: "Heraldo del Abismo",
    hp: 3600,
    atk: 26,
    def: 35,
    interval: 2,
    element: "Hydro",
    elite: true,
  },
  geovishap: {
    id: "geovishap",
    name: "Geovishap Primigenio",
    hp: 10000,
    atk: 26,
    def: 40,
    interval: 2.2,
    element: "Cryo",
    aoe: true,
    boss: true,
  },

  ruinHunter: {
    id: "ruinHunter",
    name: "Cazador de las Ruinas",
    hp: 1500,
    atk: 24,
    def: 40,
    interval: 2,
  },
  lector: {
    id: "lector",
    name: "Lector del Abismo",
    hp: 1400,
    atk: 22,
    def: 30,
    interval: 2,
    element: "Electro",
  },
  lawachurl: {
    id: "lawachurl",
    name: "Lawachurl",
    hp: 2000,
    atk: 28,
    def: 40,
    interval: 2.4,
    element: "Geo",
  },
  ruinGuard: {
    id: "ruinGuard",
    name: "Guardián de las Ruinas",
    hp: 6000,
    atk: 34,
    def: 50,
    interval: 2.4,
    elite: true,
  },
  azhdaha: {
    id: "azhdaha",
    name: "Azhdaha",
    hp: 17000,
    atk: 36,
    def: 50,
    interval: 2.4,
    element: "Geo",
    phaseElement: "Pyro",
    aoe: true,
    boss: true,
  },
};

/** Enemigos de cada nodo: [plano][nodo]. */
const ENCOUNTERS: string[][][] = [
  [
    ["slimeHydro", "slimePyro"],
    ["slimeHydro", "slimePyro", "slimeHydro"],
    ["hilichurl", "hilichurl", "hilichurl"],
    ["hilichurl", "hilichurl", "samachurl", "hilichurl"],
    ["mitachurl", "mitachurl"],
    ["oceanid"],
  ],
  [
    ["slimeHydro", "slimePyro", "hilichurl"],
    ["hoarder", "hoarder", "fatui"],
    ["fatui", "abyssMage", "hoarder"],
    ["fatui", "fatui", "abyssMage", "abyssMage"],
    ["herald", "herald"],
    ["geovishap"],
  ],
  [
    ["ruinHunter", "lector"],
    ["lawachurl", "lector", "ruinHunter"],
    ["ruinHunter", "ruinHunter", "lector", "lawachurl"],
    ["ruinGuard", "ruinGuard"],
    ["slimePyro", "slimeHydro", "hilichurl", "hilichurl"],
    ["azhdaha"],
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

export function encounterFor(node: number, madness = false): EnemyDef[] {
  const { plane, index } = nodeInfo(node);
  const k = PLANE_INFLATION[plane] * (madness ? MADNESS_MULT : 1);
  return ENCOUNTERS[plane][index].map((id) => {
    const e = ENEMIES[id];
    return {
      ...e,
      hp: Math.round(e.hp * k * ENEMY_HP_TUNING[plane]),
      atk: Math.round(e.atk * k * ENEMY_ATK_TUNING[plane] * 10) / 10,
    };
  });
}
