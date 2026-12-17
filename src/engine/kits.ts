import type { Ally, CombatCtx, Enemy } from "./combat";
import { STAMINA_MAX } from "./config";
import { charsOfRarity } from "./data";
import type { Element } from "./types";

/**
 * Habilidades de cada personaje.
 * Los porcentajes son del ataque del personaje (Neuvillette: de su vida máxima).
 * Los textos que ve el jugador están en src/data/characters.json.
 */
export interface Kit {
  skillCd?: number;
  skillCharges?: number;
  burstCd?: number;
  /** Definitiva que se usa una sola vez por combate. */
  burstOnce?: boolean;
  charged?: "stamina" | "neuvillette";
  onStart?(c: CombatCtx, a: Ally): void;
  skill?(c: CombatCtx, a: Ally): void;
  burst?(c: CombatCtx, a: Ally): void;
  onDamaged?(c: CombatCtx, a: Ally): void;
  /** Elemento de cada ataque normal (si el kit lo cambia). */
  normalElement?(c: CombatCtx, a: Ally): Element | null;
  /** Después de cada ataque normal. */
  onNormal?(c: CombatCtx, a: Ally, target: Enemy): void;
}

const imbue = (c: CombatCtx, a: Ally, el: Element, duration: number) => {
  a.imbue = el;
  a.imbueUntil = c.t + duration;
};

const teamElements = (c: CombatCtx) => new Set(c.allies.map((x) => x.element));
const onlyElements = (c: CombatCtx, allowed: Element[]) =>
  [...teamElements(c)].every((e) => allowed.includes(e));

const POTIONS = ["Velocidad", "Ataque", "Defensa", "Vida"] as const;

/** Bono temporal de daño (todo o solo ataques normales). */
const dmgBuff = (
  c: CombatCtx,
  a: Ally,
  value: number,
  duration: number,
  onlyNormal = false,
) => {
  a.flags[onlyNormal ? "normalBonus" : "allBonus"] = value;
  a.flags[onlyNormal ? "normalBonusUntil" : "allBonusUntil"] = c.t + duration;
};
const ozTickers = new WeakMap<
  Ally,
  { ticker: { until: number }; extended: number; until: number }
>();
const mirrors = (c: CombatCtx, a: Ally) =>
  c.t < Number(a.flags.mirrorsUntil ?? -1) ? Number(a.flags.mirrors ?? 0) : 0;

/** Viajero: kit según el elemento de su región. */
function viajeroKit(): Kit {
  return {
    skillCd: 10,
    burstCd: 20,
    skill(c, a) {
      switch (a.element) {
        case "Anemo": // Palm Vortex
          return c.aoe(a, 1.4, "Anemo", { kind: "skill" });
        case "Geo": // Starfell Sword
          c.hit(a, c.front(), 1.6, "Geo", { kind: "skill" });
          return void (a.shield = Math.max(a.shield, a.maxHp * 0.15));
        case "Electro": // Lightning Blade
          for (let i = 0; i < 3; i++)
            c.hit(a, c.random(), 0.6, "Electro", {
              kind: "skill",
              apply: i === 0,
            });
          return;
        case "Dendro": // Razorgrass Blade
          return c.aoe(a, 1.3, "Dendro", { kind: "skill" });
        case "Hydro": // Aquacrash
          c.hit(a, c.front(), 1.8, "Hydro", { kind: "skill" });
          return void c.selfDamage(a, a.maxHp * 0.03);
        case "Pyro": // Blazing Threshold
          c.token(a, "Llama de Natlan", 8);
          return void c.every(a, 2, 8, () =>
            c.hit(a, c.front(), 0.6, "Pyro", { kind: "skill" }),
          );
      }
    },
    burst(c, a) {
      switch (a.element) {
        case "Anemo": // Gust Surge
          return void c.every(
            a,
            1,
            5,
            () => c.aoe(a, 0.5, "Anemo", { kind: "burst" }),
            0.1,
          );
        case "Geo": // Wake of Earth
          return void c.every(
            a,
            0.8,
            2.4,
            () => c.aoe(a, 0.9, "Geo", { kind: "burst" }),
            0.1,
          );
        case "Electro": // Bellowing Thunder
          c.aoe(a, 1.8, "Electro", { kind: "burst" });
          a.flags.thunderUntil = c.t + 12;
          if (!a.flags.thunderHooked) {
            a.flags.thunderHooked = true;
            c.team.leadAttackHooks.push((target) => {
              if (c.t < Number(a.flags.thunderUntil ?? -1))
                c.hit(a, target, 0.35, "Electro", {
                  kind: "burst",
                  apply: false,
                });
            });
          }
          return;
        case "Dendro": // Surgent Manifestation
          return void c.every(
            a,
            1,
            10,
            () => c.aoe(a, 0.5, "Dendro", { kind: "burst" }),
            0.1,
          );
        case "Hydro": // Rising Waters
          c.aoe(a, 1.6, "Hydro", { kind: "burst" });
          return void c.every(a, 2, 6, () =>
            c.aoe(a, 0.4, "Hydro", { kind: "burst" }),
          );
        case "Pyro": // Plains Scorcher
          return c.aoe(a, 2.6, "Pyro", { kind: "burst" });
      }
    },
  };
}

function mavuikaKit(): Kit {
  return {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1.2, "Pyro", { kind: "skill" });
    },
    burst(c, a) {
      c.aoe(a, 2, "Pyro", { kind: "burst" });
      dmgBuff(c, a, 0.3, 8);
    },
    // Nightsoul: sus ataques normales son Pyro.
    normalElement(c, a) {
      return c.t < Number(a.flags.nightsoulUntil ?? -1) ? "Pyro" : a.imbue;
    },
  };
}

export const KITS: Record<string, Kit> = {
  amber: {
    skillCd: 10,
    burstCd: 15,
    skill(c, a) {
      c.log("Amber invoca a Baron Bunny");
      c.taunt("Baron Bunny", a.maxHp * 0.3, 8, () => {
        c.log("Baron Bunny explota");
        c.aoe(a, 1.75, "Pyro", { kind: "skill" });
      });
    },
    burst(c, a) {
      c.log("Amber: lluvia de flechas");
      c.aoe(a, 1.25, "Pyro", { kind: "burst" });
    },
  },

  yanfei: {
    skillCd: 12,
    burstCd: 20,
    charged: "stamina",
    skill(c, a) {
      c.hit(a, c.front(), 0.95, "Pyro", { kind: "skill" });
      a.shield = Math.max(a.shield, a.atk);
    },
    burst(c, a) {
      a.flags.freeChargedUntil = c.t + 10;
      c.log("Yanfei: ataques cargados sin stamina");
    },
  },

  xiangling: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.token(a, "Guoba", 8);
      c.every(a, 2, 8, () =>
        c.hit(a, c.front(), 0.75, "Pyro", { kind: "skill" }),
      );
    },
    burst(c, a) {
      const first = c.allies.find((x) => x.zone === "on") ?? null;
      c.team.pyronadoOwner = a;
      c.team.pyronadoTarget = first;
      c.team.pyronadoUntil = c.t + 10;
      if (first) c.log(`Xiangling: el Pyronado rodea a ${first.name}`);
    },
  },

  chevreuse: {
    skillCd: 16,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1, "Pyro", { kind: "skill" });
      if (onlyElements(c, ["Pyro", "Electro"])) {
        c.every(a, 4, 12, () => {
          for (const x of c.allies) c.heal(x, a.atk * 1.25);
        });
      }
    },
    burst(c, a) {
      c.aoe(a, 0.85, "Pyro", { kind: "burst" });
      c.team.overloadBonusUntil = c.t + 10;
    },
  },

  clorinde: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      a.buffs.push({ stat: "atkSpeed", value: 0.1, until: c.t + 10 });
      imbue(c, a, "Electro", 10);
      c.selfDamage(a, a.maxHp * 0.04);
    },
    burst(c, a) {
      c.aoe(a, 1.25, "Electro", { kind: "burst" });
    },
  },

  fischl: {
    skillCd: 15,
    onStart(c, a) {
      // Hexerei: las reacciones Electro alargan a Oz 3 s (máx. 12 s por invocación).
      if (!a.flags.hexerei) return;
      c.team.reactionHooks.push((els) => {
        const oz = ozTickers.get(a);
        if (
          !oz ||
          oz.until <= c.t ||
          !els.includes("Electro") ||
          oz.extended >= 12
        )
          return;
        oz.ticker.until += 3;
        oz.extended += 3;
      });
    },
    skill(c, a) {
      c.token(a, "Oz", 10);
      const ticker = c.every(a, 3, 10, () =>
        c.hit(a, c.front(), 1, "Electro", { kind: "skill" }),
      );
      ozTickers.set(a, {
        ticker,
        extended: 0,
        get until() {
          return ticker.until;
        },
      });
    },
  },

  jean: {
    skillCd: 8,
    burstCd: 25,
    skill(c, a) {
      c.hit(a, c.front(), 1, "Anemo", { kind: "skill" });
    },
    burst(c, a) {
      c.log("Jean crea un campo de viento");
      c.every(
        a,
        3.5,
        10,
        () => {
          for (const x of c.allies) c.heal(x, a.maxHp * 0.1);
          c.aoe(a, 0.5, "Anemo", { kind: "burst" });
        },
        0.1,
      );
    },
  },

  lynette: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 0.75, "Anemo", { kind: "skill" });
      imbue(c, a, "Anemo", 10);
    },
    burst(c, a) {
      c.log("Lynette lanza su sombrero sorpresa");
      c.taunt("Sombrero", Infinity, 8);
      c.every(a, 2, 8, () =>
        c.hit(a, c.random(), 1.25, "Anemo", { kind: "burst" }),
      );
    },
  },

  navia: {
    skillCd: 10,
    burstCd: 20,
    skill(c, a) {
      const crystals = c.team.crystals;
      c.hit(a, c.front(), 0.8 + 0.05 * crystals, "Geo", { kind: "skill" });
      c.team.crystals = 0;
    },
    burst(c, a) {
      c.token(a, "Cañones", 10);
      c.every(a, 3, 10, () => {
        c.hit(a, c.random(), 0.5, "Geo", { kind: "burst" });
        c.team.crystals = Math.min(6, c.team.crystals + 1);
      });
    },
  },

  ganyu: {
    skillCd: 20,
    skill(c, a) {
      c.aoe(a, 1.2, "Cryo", { kind: "skill" });
    },
  },

  hutao: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.selfDamage(a, a.hp * 0.2);
      imbue(c, a, "Pyro", 8);
      a.flags.paramitaUntil = c.t + 8;
    },
    burst(c, a) {
      c.aoe(a, 1.25, "Pyro", { kind: "burst" });
      c.heal(a, a.maxHp * 0.4);
    },
  },

  escoffier: {
    // El artilugio de cocina dura todo el combate.
    onStart(c, a) {
      const count = Math.min(
        4,
        c.allies.filter((x) => x.element === "Cryo" || x.element === "Hydro")
          .length,
      );
      const shred = [0, 0.1, 0.2, 0.3, 0.6][count];
      c.token(a, "Artilugio de cocina", 999);
      c.every(a, 4, 999, () => {
        const target = c.random();
        if (!target) return;
        c.hit(a, target, 1.1, "Cryo", { kind: "skill" });
        target.resShred = shred;
        target.resShredUntil = c.t + 8;
      });
    },
  },

  emilie: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      for (const e of c.enemies) c.aura(a, e, "Dendro");
      c.token(a, "Perfumador", 15);
      c.team.emBuff = 120;
      c.team.emBuffUntil = c.t + 15;
    },
    burst(c, a) {
      const interval = onlyElements(c, ["Pyro", "Dendro"]) ? 2.5 : 5;
      c.every(a, interval, 15, () =>
        c.hit(a, c.random(), 0.7, "Dendro", { kind: "burst" }),
      );
      c.team.burningBonusUntil = c.t + 15;
    },
  },

  klee: {
    onStart(c, a) {
      if (a.flags.hexerei) {
        c.log("Klee (Hexerei): ¡Bomba Saltarina!");
        c.aoe(a, 1.75, "Pyro", { kind: "skill" });
      }
      c.every(a, 2, 999, () =>
        c.hit(a, c.front(), 0.2, "Pyro", { kind: "skill" }),
      );
    },
    onDamaged(c, a) {
      if (a.flags.alice || a.hp > a.maxHp * 0.4) return;
      a.flags.alice = true;
      const target = a.lastAttacker?.alive ? a.lastAttacker : c.front();
      c.log("¡Alice viene al rescate de Klee!");
      c.hit(a, target, 3, "Pyro", { kind: "passive", quarterVsElite: true });
    },
  },

  albedo: {
    burstCd: 25,
    onStart(c, a) {
      for (const x of c.allies) x.shield += a.def * 1.5;
      const potion = POTIONS[c.rng.int(POTIONS.length)];
      if (potion === "Velocidad")
        a.buffs.push({ stat: "atkSpeed", value: 0.2, until: Infinity });
      if (potion === "Ataque") a.atk *= 1.2;
      if (potion === "Defensa") a.def *= 1.1;
      if (potion === "Vida") a.flags.lifePotion = true;
      c.log(`Albedo toma una poción de ${potion}`);
    },
    burst(c, a) {
      c.aoe(a, 1.25, "Geo", { kind: "burst" });
      // Cada segundo: 25% +60% = 40% de daño Geo.
      c.every(a, 1, a.flags.hexerei ? 22 : 16, () =>
        c.aoe(a, 0.4, "Geo", { kind: "burst" }),
      );
    },
  },

  shenhe: {
    skillCd: 15,
    skill(c, a) {
      c.team.cryoOnFieldBonusUntil = c.t + 9;
      c.every(a, 3, 9, () => c.aoe(a, 0.8, "Cryo", { kind: "skill" }), 0.1);
    },
  },

  yelan: {
    onStart(c, a) {
      // Dados Clarividentes: todo el combate, atacan junto al primer aliado On-Field.
      c.token(a, "Dados Clarividentes", 999);
      let n = 0;
      c.team.leadAttackHooks.push((target) => {
        n++;
        c.hit(a, target.alive ? target : c.front(), 1.1, "Hydro", {
          kind: "skill",
          apply: n % 3 === 1,
        });
      });
      c.team.firstAttackHooks.push(() => {
        const roll = 2 + c.rng.int(6) + c.rng.int(6);
        if (roll < 8) {
          // Sin recompensa.
        } else if (roll < 11) c.rewards.mora += 1;
        else if (roll < 12) c.rewards.refreshes += 2;
        else {
          const options = charsOfRarity(3).filter(
            (ch) => ch.region === "Liyue",
          );
          c.rewards.units.push(options[c.rng.int(options.length)].id);
        }
        c.log(`Yelan saca ${roll} en los dados`);
      });
    },
  },

  neuvillette: {
    skillCd: 15,
    burstCd: 25,
    charged: "neuvillette",
    skill(c, a) {
      c.hit(a, c.front(), 1, "Hydro", { kind: "skill" });
      a.flags.orbs = Math.min(9, Number(a.flags.orbs ?? 0) + 6);
    },
    burst(c, a) {
      c.aoe(a, 1.25, "Hydro", { kind: "burst" });
      a.flags.orbs = Math.min(9, Number(a.flags.orbs ?? 0) + 9);
    },
  },

  varka: {
    burstCd: 30,
    onStart(c, a) {
      const ok = (x?: { element: string }) =>
        !!x && ["Hydro", "Cryo", "Pyro"].includes(x.element);
      const front = c.allies.filter((x) => x.zone === "on");
      if (front[0] !== a) return;
      // Prioriza al segundo On-Field; si no sirve, al primer Off-Field Hydro, Cryo o Pyro.
      const pick = ok(front[1])
        ? front[1]
        : c.allies.find((x) => x.zone === "off" && ok(x));
      if (pick) {
        a.flags.secondSword = pick.element;
        c.log(`Varka imbuye su segunda espada con ${pick.element}`);
      }
    },
    normalElement(_c, a) {
      const second = a.flags.secondSword as Element | undefined;
      return second && a.normalCount % 2 === 0 ? second : "Anemo";
    },
    burst(c, a) {
      c.aoe(a, 1.5, "Anemo", { kind: "burst" });
      const second = a.flags.secondSword as Element | undefined;
      if (second) c.aoe(a, 1, second, { kind: "burst" });
    },
  },

  xiao: {
    skillCd: 10,
    skillCharges: 2,
    burstOnce: true,
    skill(c, a) {
      c.hit(a, c.front(), 1.25, "Anemo", { kind: "skill" });
    },
    burst(c, a) {
      c.log("Xiao activa el Azote de Todos los Males");
      imbue(c, a, "Anemo", 15);
      a.buffs.push({
        stat: "atkSpeed",
        value: 0.3 * (1 + a.moveSpeed),
        until: c.t + 15,
      });
      if (!a.adeptusChosen)
        c.every(a, 1, 15, () => c.selfDamage(a, a.maxHp * 0.05));
    },
  },

  // ---------- Inazuma ----------
  kirara: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 0.8, "Dendro", { kind: "skill" });
      a.shield = Math.max(a.shield, a.maxHp * 0.25);
    },
    burst(c, a) {
      c.aoe(a, 1, "Dendro", { kind: "burst" });
      c.every(a, 0.6, 1.8, () =>
        c.hit(a, c.random(), 0.4, "Dendro", { kind: "burst" }),
      );
    },
  },

  yoimiya: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      imbue(c, a, "Pyro", 10);
      dmgBuff(c, a, 0.2, 10, true);
    },
    burst(c, a) {
      c.aoe(a, 1.25, "Pyro", { kind: "burst" });
      c.every(a, 2, 10, () =>
        c.hit(a, c.front(), 0.5, "Pyro", { kind: "burst" }),
      );
    },
  },

  sara: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1, "Electro", { kind: "skill" });
      const first = c.allies.find((x) => x.zone === "on");
      if (first) dmgBuff(c, first, 0.2, 6);
    },
    burst(c, a) {
      c.aoe(a, 1.2, "Electro", { kind: "burst" });
      c.every(a, 0.5, 2, () =>
        c.hit(a, c.random(), 0.3, "Electro", { kind: "burst" }),
      );
    },
  },

  ayaka: {
    skillCd: 10,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 1.5, "Cryo", { kind: "skill" });
      imbue(c, a, "Cryo", 6);
    },
    burst(c, a) {
      c.every(a, 1, 5, () => c.aoe(a, 0.3, "Cryo", { kind: "burst" }), 0.1);
    },
  },

  yae: {
    burstCd: 25,
    onStart(c, a) {
      c.token(a, "Sesshou Sakura ×3", 999);
      c.every(a, 3, 999, () =>
        c.hit(a, c.random(), 0.6, "Electro", { kind: "skill" }),
      );
    },
    burst(c, a) {
      c.hit(a, c.front(), 2, "Electro", { kind: "burst" });
      c.every(a, 0.4, 1.2, () =>
        c.hit(a, c.random(), 1, "Electro", { kind: "burst" }),
      );
    },
  },

  itto: {
    skillCd: 10,
    burstOnce: true,
    skill(c, a) {
      c.log("Itto lanza a Ushi");
      c.aoe(a, 1.5, "Geo", { kind: "skill" });
    },
    burst(c, a) {
      c.log("Itto: ¡Contemplad a Itto el Malvado!");
      imbue(c, a, "Geo", 11);
      a.buffs.push({ stat: "atkSpeed", value: 0.4, until: c.t + 11 });
      dmgBuff(c, a, 0.5, 11);
    },
  },

  // ---------- Sumeru ----------
  cyno: {
    skillCd: 8,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1.2, "Electro", { kind: "skill" });
    },
    burst(c, a) {
      imbue(c, a, "Electro", 10);
      a.buffs.push({ stat: "atkSpeed", value: 0.25, until: c.t + 10 });
      a.flags.emBonus = 100;
      a.flags.emBonusUntil = c.t + 10;
    },
  },

  tighnari: {
    skillCd: 12,
    burstCd: 15,
    charged: "stamina",
    skill(c, a) {
      c.aoe(a, 0.7, "Dendro", { kind: "skill" });
    },
    burst(c, a) {
      for (let i = 0; i < 6; i++)
        c.hit(a, c.random(), 0.25, "Dendro", {
          kind: "burst",
          apply: i % 2 === 0,
        });
    },
  },

  alhaitham: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1, "Dendro", { kind: "skill" });
      a.flags.mirrors = 3;
      a.flags.mirrorsUntil = c.t + 12;
    },
    normalElement(c, a) {
      return mirrors(c, a) ? "Dendro" : a.imbue;
    },
    onNormal(c, a, target) {
      const m = mirrors(c, a);
      if (m)
        c.hit(a, target, 0.2 * m, "Dendro", { kind: "skill", apply: false });
    },
    burst(c, a) {
      c.aoe(a, 1 + 0.4 * mirrors(c, a), "Dendro", { kind: "burst" });
      a.flags.mirrors = 0;
    },
  },

  collei: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 0.6, "Dendro", { kind: "skill" });
      c.every(a, 2, 2, () => c.aoe(a, 0.6, "Dendro", { kind: "skill" }));
    },
    burst(c, a) {
      c.token(a, "Cuilein-Anbar", 6);
      c.every(a, 1, 6, () => c.aoe(a, 0.3, "Dendro", { kind: "burst" }));
    },
  },

  nilou: {
    skillCd: 15,
    burstCd: 20,
    onStart(c) {
      if (onlyElements(c, ["Hydro", "Dendro"])) {
        c.team.nilouBloom = true;
        c.log("Nilou: Cáliz Dorado activo");
      }
    },
    skill(c, a) {
      c.every(a, 1, 3, () => c.aoe(a, 0.6, "Hydro", { kind: "skill" }), 0.1);
    },
    burst(c, a) {
      c.aoe(a, 1.5, "Hydro", { kind: "burst" });
      c.every(a, 2, 2, () => c.aoe(a, 1, "Hydro", { kind: "burst" }));
    },
  },

  nefer: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1, "Dendro", { kind: "skill" });
      imbue(c, a, "Dendro", 8);
      dmgBuff(c, a, 0.3, 8, true);
    },
    burst(c, a) {
      c.aoe(a, 1.2, "Dendro", { kind: "burst" });
      c.every(a, 1, 1, () => c.aoe(a, 1.2, "Dendro", { kind: "burst" }));
    },
  },

  nahida: {
    skillCd: 10,
    burstCd: 25,
    skill(c, a) {
      c.aoe(a, 1.2, "Dendro", { kind: "skill" });
      // Semilla de Skandha: los marcados comparten las reacciones Dendro durante 25 s.
      for (const e of c.enemies) if (e.alive) e.nahidaMarkUntil = c.t + 25;
      c.every(a, 3, 10, () => c.aoe(a, 0.6, "Dendro", { kind: "skill" }));
    },
    burst(c, a) {
      c.log("Nahida despliega el Santuario de Maya");
      c.team.emBuff = Math.max(c.team.emBuff, 100);
      c.team.emBuffUntil = c.t + 10;
    },
  },

  // ---------- Natlan ----------
  bennett: {
    skillCd: 8,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1.3, "Pyro", { kind: "skill" });
    },
    burst(c, a) {
      c.aoe(a, 1.2, "Pyro", { kind: "burst" });
      c.token(a, "Fantastic Voyage", 8);
      c.every(a, 1, 8, () => {
        for (const x of c.allies)
          if (x.zone === "on") c.heal(x, x.maxHp * 0.03);
      });
    },
  },

  kachina: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.token(a, "Turbo Twirly", 8);
      c.every(a, 1, 8, () =>
        c.hit(a, c.front(), 0.4, "Geo", { kind: "skill" }),
      );
    },
    burst(c, a) {
      c.aoe(a, 1.5, "Geo", { kind: "burst" });
    },
  },

  mavuika: mavuikaKit(),
  mavuika5: mavuikaKit(),

  xilonen: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.hit(a, c.front(), 1, "Geo", { kind: "skill" });
    },
    burst(c, a) {
      c.aoe(a, 1, "Geo", { kind: "burst" });
      for (const x of c.allies) if (x.zone === "on") c.heal(x, x.maxHp * 0.1);
    },
  },

  citlali: {
    skillCd: 45,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 0.7, "Cryo", { kind: "skill" });
      // También da el escudo de su Nightsoul a los aliados On-Field.
      for (const x of c.allies)
        if (x.zone === "on") x.shield = Math.max(x.shield, c.em(a) * 1.5);
      c.token(a, "Itzpapa", 10);
      c.every(a, 2, 10, () =>
        c.hit(a, c.random(), 0.4, "Cryo", { kind: "skill" }),
      );
    },
    burst(c, a) {
      c.aoe(a, 1.5, "Cryo", { kind: "burst" });
      c.every(a, 0.5, 1, () =>
        c.hit(a, c.random(), 0.8, "Cryo", { kind: "burst" }),
      );
    },
  },

  ineffa: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 0.8, "Electro", { kind: "skill" });
      c.token(a, "Birgitta", 10);
      c.every(a, 2, 10, () =>
        c.hit(a, c.front(), 0.5, "Electro", { kind: "skill" }),
      );
    },
    burst(c, a) {
      c.aoe(a, 1.8, "Electro", { kind: "burst" });
    },
  },

  // ---------- Nod Krai ----------
  aino: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 1, "Hydro", { kind: "skill" });
    },
    burst(c, a) {
      c.every(
        a,
        1.5,
        9,
        () => c.hit(a, c.random(), 0.4, "Hydro", { kind: "burst" }),
        0.1,
      );
    },
  },

  lauma: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 0.8, "Dendro", { kind: "skill" });
      c.every(a, 2, 8, () => c.aoe(a, 0.4, "Dendro", { kind: "skill" }));
    },
    burst(c, a) {
      c.log("Lauma: +100 de Maestría Elemental al equipo");
      c.team.emBuff = Math.max(c.team.emBuff, 100);
      c.team.emBuffUntil = c.t + 10;
    },
  },

  flins: {
    skillCd: 10,
    burstCd: 20,
    skill(c, a) {
      imbue(c, a, "Electro", 10);
      dmgBuff(c, a, 0.2, 10);
    },
    burst(c, a) {
      const f = c.front();
      c.hit(a, f, 2, "Electro", { kind: "burst" });
      for (const e of c.enemies)
        if (e.alive && e !== f) c.hit(a, e, 1, "Electro", { kind: "burst" });
    },
  },

  linnea: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.token(a, "Lumi", 10);
      c.every(a, 2, 10, () =>
        c.hit(a, c.front(), 0.5, "Geo", { kind: "skill" }),
      );
    },
    burst(c, a) {
      c.aoe(a, 1.2, "Geo", { kind: "burst" });
      for (const x of c.allies) if (x.zone === "on") c.heal(x, x.maxHp * 0.1);
    },
  },

  columbina: {
    skillCd: 12,
    burstCd: 25,
    skill(c, a) {
      c.aoe(a, 1.5, "Hydro", { kind: "skill" });
    },
    burst(c, a) {
      c.aoe(a, 3, "Hydro", { kind: "burst" });
      // Las reacciones lunares hacen 25% más de daño durante 15 s.
      c.team.lunarBonusUntil = c.t + 15;
      c.log("Columbina: +25% de daño a las reacciones lunares durante 15 s");
    },
  },

  // ---------- Errantes ----------
  kazuha: {
    skillCd: 8,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 1.3, "Anemo", { kind: "skill" });
    },
    burst(c, a) {
      c.aoe(a, 2.5, "Anemo", { kind: "burst" });
      c.every(a, 1, 5, () => c.aoe(a, 0.4, "Anemo", { kind: "burst" }));
    },
  },

  jahoda: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 0.9, "Anemo", { kind: "skill" });
    },
    burst(c, a) {
      for (const x of c.allies) if (x.zone === "on") c.heal(x, x.maxHp * 0.15);
      c.aoe(a, 1, "Anemo", { kind: "burst" });
    },
  },

  mona: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      c.token(a, "Fantasma", 4);
      c.every(a, 1, 4, () =>
        c.aoe(a, 0.3, "Hydro", { kind: "skill", apply: false }),
      );
      c.every(a, 4, 4, () => c.aoe(a, 1.3, "Hydro", { kind: "skill" }));
    },
    burst(c, a) {
      for (const e of c.enemies) if (e.alive) c.aura(a, e, "Hydro");
      c.every(a, 5, 5, () => {
        c.aoe(a, 2.5, "Hydro", { kind: "burst" });
        c.team.omenUntil = c.t + 5;
        c.log("Mona: Presagio, los enemigos reciben +20% de daño");
      });
    },
  },

  skirk: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      imbue(c, a, "Cryo", 10);
      dmgBuff(c, a, 0.4, 10);
    },
    burst(c, a) {
      for (let i = 0; i < 5; i++)
        c.hit(a, c.front(), 0.6, "Cryo", { kind: "burst", apply: i % 2 === 0 });
    },
  },

  trotamundos: {
    skillCd: 12,
    burstCd: 20,
    skill(c, a) {
      imbue(c, a, "Anemo", 10);
      a.buffs.push({ stat: "atkSpeed", value: 0.3, until: c.t + 10 });
      dmgBuff(c, a, 0.2, 10);
    },
    burst(c, a) {
      for (let i = 0; i < 5; i++)
        c.aoe(a, 0.5, "Anemo", { kind: "burst", apply: i === 0 });
    },
  },

  lohen: {
    skillCd: 10,
    burstCd: 20,
    skill(c, a) {
      const target = c.front();
      c.hit(a, target, 1.2, "Cryo", { kind: "skill" });
      // Unforeseen Strike: −20% de defensa al enemigo golpeado (10 s, no se suma a Superconductor).
      if (target?.alive)
        target.defDownUntil = Math.max(target.defDownUntil, c.t + 10);
    },
    burst(c, a) {
      c.aoe(a, 1.8, "Cryo", { kind: "burst" });
      // Manifest Judgement: quita el 20% de la vida máxima a cada enemigo (5% a élites y jefes).
      for (const e of c.enemies)
        if (e.alive)
          c.rawHit(a, e, e.maxHp * (e.elite ? 0.05 : 0.2), "Cryo", true);
    },
  },

  nicole: {
    skillCd: 15,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 0.8, "Pyro", { kind: "skill" });
      for (const x of c.allies) {
        if (x.zone !== "on") continue;
        x.shield = Math.max(x.shield, a.maxHp * 0.2);
        // Hexerei: con su escudo, ataque extra igual al 150% del de Nicole.
        if (a.flags.hexerei) x.flags.nicoleAtk = a.atk * 1.5;
      }
    },
    burst(c, a) {
      c.aoe(a, 2, "Pyro", { kind: "burst" });
    },
  },

  sandrone: {
    skillCd: 7,
    burstCd: 25,
    charged: "stamina",
    onStart(c, a) {
      // Con cada Superconductor del equipo, sus ataques cargados hacen +150% durante 8 s.
      c.team.reactionHooks.push((els) => {
        if (!els.includes("Cryo") || !els.includes("Electro")) return;
        a.flags.chargedBonus = 1.5;
        a.flags.chargedBonusUntil = c.t + 8;
      });
    },
    skill(c, a) {
      // Differential Analysis: no hace daño, recupera toda la stamina.
      a.stamina = STAMINA_MAX;
      c.log("Sandrone: stamina recuperada");
    },
    burst(c, a) {
      // Q.E.D.: 300% Cryo en área, +150% a los enemigos con los que hace Superconductor.
      for (const e of c.enemies) {
        if (!e.alive) continue;
        c.hit(a, e, e.aura === "Electro" ? 3 * 2.5 : 3, "Cryo", {
          kind: "burst",
        });
      }
    },
  },

  // ---------- Arcontes ----------
  venti: {
    skillCd: 8,
    burstCd: 20,
    skill(c, a) {
      c.aoe(a, 1.2, "Anemo", { kind: "skill" });
    },
    burst(c, a) {
      c.token(a, "Ojo de la Tormenta", 8);
      c.every(a, 1, 8, () => c.aoe(a, 0.3, "Anemo", { kind: "burst" }), 0.1);
    },
    // Hexerei: ataques normales Anemo con daño extra según su Maestría.
    normalElement(c, a) {
      return a.flags.hexerei ? "Anemo" : a.imbue;
    },
    onNormal(c, a, target) {
      if (a.flags.hexerei) c.rawHit(a, target, c.em(a) * 1.25, "Anemo");
    },
  },

  zhongli: {
    skillCd: 12,
    burstCd: 25,
    skill(c, a) {
      for (const x of c.allies)
        if (x.zone === "on") x.shield = Math.max(x.shield, a.maxHp * 0.3);
      c.token(a, "Estela de piedra", 10);
      c.every(a, 2, 10, () => c.aoe(a, 0.5, "Geo", { kind: "skill" }));
    },
    burst(c, a) {
      c.aoe(a, 3, "Geo", { kind: "burst" });
      for (const e of c.enemies) {
        if (!e.alive) continue;
        e.petrifiedUntil = c.t + (e.elite ? 1.5 : 3);
        // Adeptus elegido: la Petrificación puede ejecutar (no élites ni jefes).
        if (
          !e.elite &&
          c.team.zhongliExecute &&
          c.rng.next() < c.team.zhongliExecute
        )
          c.execute(a, e);
      }
      c.log("Zhongli petrifica a los enemigos");
    },
  },

  raiden: {
    skillCd: 10,
    burstCd: 25,
    skill(c, a) {
      c.aoe(a, 1.2, "Electro", { kind: "skill" });
      a.flags.eyeUntil = c.t + 25;
      if (!a.flags.eyeHooked) {
        a.flags.eyeHooked = true;
        c.team.leadAttackHooks.push((target) => {
          if (
            c.t >= Number(a.flags.eyeUntil ?? -1) ||
            c.t < Number(a.flags.eyeNext ?? -1)
          )
            return;
          a.flags.eyeNext = c.t + 1;
          c.hit(a, target, 0.3, "Electro", { kind: "skill", apply: false });
        });
      }
    },
    burst(c, a) {
      c.hit(a, c.front(), 4, "Electro", { kind: "burst" });
      if (a.zone === "on") {
        imbue(c, a, "Electro", 7);
        dmgBuff(c, a, 0.5, 7);
      }
    },
  },

  viajero: viajeroKit(),

  furina: {
    skillCd: 18,
    burstCd: 20,
    onStart(c, a) {
      // Pneuma: la Mini-Oceanida cura durante todo el combate.
      if (a.flags.furinaMode === "pneuma") {
        c.token(a, "Mini-Oceanida", 999);
        c.every(a, 7, 999, () => {
          for (const x of c.allies)
            if (x.zone === "on") c.heal(x, a.maxHp * 0.05);
        });
      }
    },
    skill(c, a) {
      if (a.flags.furinaMode !== "ousia")
        return c.aoe(a, 1, "Hydro", { kind: "skill" });
      // Ousia: el salón ataca; cada golpe cuesta vida a Furina y sube el daño del equipo.
      const salon = (mult: number) => () => {
        c.hit(a, c.random(), mult, "Hydro", { kind: "skill", apply: false });
        c.selfDamage(a, a.maxHp * 0.01);
        c.team.fanfare = Math.min(0.4, c.team.fanfare + 0.04);
      };
      c.token(a, "Usher, Chevalmarin y Crabaletta", 15);
      c.every(a, 3, 15, salon(0.5));
      c.every(a, 1.5, 15, salon(0.25));
      c.every(a, 5, 15, salon(0.8));
    },
    burst(c, a) {
      c.aoe(a, 1.5, "Hydro", { kind: "burst" });
    },
  },

  arlecchino: {
    skillCd: 15,
    burstCd: 20,
    onStart(c, a) {
      // Deuda de Sangre: drena 1% de la vida máxima del marcado cada 4 s (0,25% élites y jefes).
      let marked: Enemy | undefined = c.front();
      c.token(a, "Deuda de Sangre", 999);
      c.every(a, 4, 999, () => {
        if (!marked || !marked.alive) marked = c.front();
        if (marked)
          c.rawHit(
            a,
            marked,
            marked.maxHp * (marked.elite ? 0.0025 : 0.01),
            "Pyro",
            true,
          );
      });
    },
    skill(c, a) {
      c.aoe(a, 1.2, "Pyro", { kind: "skill" });
    },
    burst(c, a) {
      c.aoe(a, 2.5, "Pyro", { kind: "burst" });
    },
  },

  lyney: {
    skillCd: 8,
    burstCd: 20,
    charged: "stamina",
    skill(c, a) {
      c.hit(a, c.front(), 1.1, "Pyro", { kind: "skill" });
    },
    burst(c, a) {
      const target = c.front();
      c.aoe(a, 1.25, "Pyro", { kind: "burst" });
      if (target?.alive) {
        const mark = c.team.lyneyMark;
        c.team.lyneyMark =
          mark && mark.target === target
            ? { target, stacks: Math.min(4, mark.stacks + 1) }
            : { target, stacks: 1 };
      }
    },
  },
};
