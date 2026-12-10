import {
  BASE_CRIT_DMG,
  BASE_CRIT_RATE,
  BASE_STATS,
  BURST_COST,
  ENERGY_PER_ATTACK,
  ENERGY_PER_SECOND,
  ENERGY_PER_SKILL,
  ROLE_MODS,
  SKILL_CD,
  TIER_MULT,
} from './config';
import { BOND_VALUES, bondLevel, computeBonds } from './bonds';
import { getChar } from './data';
import type { EnemyDef } from './enemies';
import { Rng } from './rng';
import type { Element, Role, Tier, Zone } from './types';

export interface CombatAllyInput {
  charId: string;
  tier: Tier;
  zone: Zone;
}

export interface AllyStats {
  maxHp: number;
  atk: number;
  def: number;
  critRate: number;
  critDmg: number;
  atkSpeed: number; // bono, 0.2 = +20%
  skillCd: number;
  er: number;
  normalDmg: number;
  burstDmg: number;
}

export interface TeamMods {
  overloadDmg: number;
  swirlDmg: number;
  reactionBonus: number;
  enemyDmgTaken: number;
  boreas: boolean;
  iudex: boolean;
}

interface Ally extends AllyStats {
  key: string;
  charId: string;
  name: string;
  element: Element;
  role: Role;
  zone: Zone;
  hp: number;
  shield: number;
  energy: number;
  attackTimer: number;
  skillTimer: number;
  normalCount: number;
  kills: number;
  baseMaxHp: number;
  alive: boolean;
}

interface Enemy {
  key: string;
  def: EnemyDef;
  name: string;
  hp: number;
  maxHp: number;
  attackTimer: number;
  aura: Element | null;
  auraUntil: number;
  auraLockUntil: number;
  frozenUntil: number;
  defDownUntil: number;
  element?: Element;
  phased: boolean;
  alive: boolean;
}

interface Summon {
  owner: Ally;
  until: number;
  timer: number;
  ticks: number;
}

interface Dot {
  target: Enemy;
  perSecond: number;
  until: number;
  timer: number;
}

export interface CombatFrame {
  t: number;
  allies: { key: string; hp: number; maxHp: number; shield: number; energy: number }[];
  enemies: { key: string; hp: number; maxHp: number; aura: Element | null }[];
}

export interface CombatEvent {
  t: number;
  text: string;
}

export interface CombatResult {
  won: boolean;
  completion: number;
  duration: number;
  frames: CombatFrame[];
  events: CombatEvent[];
  allyInfo: { key: string; charId: string; name: string; element: Element; zone: Zone; tier: Tier }[];
  enemyInfo: { key: string; name: string; element?: Element; boss: boolean; elite: boolean }[];
  damageByAlly: Record<string, number>;
}

const DT = 0.1;
const FRAME_EVERY = 0.5;
const AURA_DURATION = 6;
const ATK_BUFF = 0.2;

/** Calcula las estadísticas finales de cada aliado con Tier y lazos aplicados. */
export function buildTeam(allies: CombatAllyInput[], adeptusChoice: string | null): { stats: AllyStats[]; mods: TeamMods } {
  const charIds = allies.map((a) => a.charId);
  const bonds = computeBonds(charIds);
  const lvl = (id: string) => bondLevel(bonds, id);
  const present = new Set(charIds);

  // Errante: cada miembro presente da su bono a todo el equipo.
  const errLvl = lvl('errante');
  const errMult = errLvl >= 0 ? BOND_VALUES.errante.mult[errLvl] : 0;
  const err: Record<string, number> = {};
  if (errLvl >= 0) {
    for (const id of present) {
      const bonus = BOND_VALUES.errante.perMember[id];
      if (bonus) for (const [k, v] of Object.entries(bonus)) err[k] = (err[k] ?? 0) + v * errMult;
    }
  }

  const adeptusLvl = lvl('adeptus');
  const chosen = adeptusLvl >= 0 && adeptusChoice && present.has(adeptusChoice) ? adeptusChoice : null;
  const adeptus = chosen ? BOND_VALUES.adeptus[chosen] : undefined;
  const adeptusVal = (key: string) => (adeptus && adeptus[key] ? adeptus[key][Math.min(adeptusLvl, 3)] : 0);

  const stats = allies.map((a) => {
    const c = getChar(a.charId);
    const base = BASE_STATS[c.rarity];
    const role = ROLE_MODS[c.role];
    const tm = TIER_MULT[a.tier];
    const member = (bond: string) => c.bonds.includes(bond);
    const isChosen = chosen === a.charId;

    let hpBonus = 0;
    let atkBonus = err.atk ?? 0;
    let defBonus = 0;
    let atkSpeed = err.atkSpeed ?? 0;
    let cdr = 0;
    let skillCdFlat = 0;
    let burstDmg = 0;

    const mon = lvl('mondstadt');
    if (mon >= 0 && member('mondstadt')) {
      atkSpeed += BOND_VALUES.mondstadt.atkSpeed[mon];
      cdr += BOND_VALUES.mondstadt.skillCdr[mon];
    }
    const liy = lvl('liyue');
    if (liy >= 0 && member('liyue')) defBonus += BOND_VALUES.liyue.def[liy];
    const fon = lvl('fontaine');
    if (fon >= 0 && member('fontaine')) hpBonus += BOND_VALUES.fontaine.hp[fon];
    const fav = lvl('favonius');
    if (fav >= 0 && member('favonius')) atkBonus += BOND_VALUES.favonius.atk[fav];
    const hex = lvl('hexerei');
    if (hex >= 0 && member('hexerei')) hpBonus += BOND_VALUES.hexerei.hp[hex];
    if (isChosen) {
      atkBonus += adeptusVal('atk');
      atkSpeed += adeptusVal('atkSpeed');
      defBonus += adeptusVal('def');
      burstDmg += adeptusVal('burstDmg');
      skillCdFlat += adeptusVal('skillCd');
    }

    return {
      maxHp: Math.round(base.hp * role.hp * tm * (1 + hpBonus)),
      atk: base.atk * role.atk * tm * (1 + atkBonus),
      def: base.def * (1 + defBonus),
      critRate: BASE_CRIT_RATE + (err.critRate ?? 0),
      critDmg: BASE_CRIT_DMG + (err.critDmg ?? 0),
      atkSpeed,
      skillCd: Math.max(2, SKILL_CD[c.role] * (1 - cdr) - skillCdFlat),
      er: 1 + (err.energyRecharge ?? 0),
      normalDmg: err.normalDmg ?? 0,
      burstDmg,
    };
  });

  const mel = lvl('mellizos');
  const mods: TeamMods = {
    overloadDmg: err.overloadDmg ?? 0,
    swirlDmg: err.swirlDmg ?? 0,
    reactionBonus: err.em ?? 0,
    enemyDmgTaken: (mel >= 0 ? BOND_VALUES.mellizos.enemyDmgTaken[0] : 0) + (err.enemyDmgTaken ?? 0),
    boreas: lvl('boreas') >= 0,
    iudex: lvl('iudex') >= 0,
  };
  return { stats, mods };
}

const REACTION_NAMES: Record<string, string> = {
  vaporize: 'Vaporizar',
  melt: 'Derretir',
  overload: 'Sobrecarga',
  electrocharged: 'Electrocargado',
  superconduct: 'Superconductor',
  freeze: 'Congelar',
  swirl: 'Torbellino',
  crystallize: 'Cristalizar',
  burning: 'Quemadura',
  bloom: 'Florecimiento',
  quicken: 'Intensificación',
};

function reactionOf(trigger: Element, aura: Element): string | null {
  const pair = (a: Element, b: Element) => (trigger === a && aura === b) || (trigger === b && aura === a);
  if (trigger === 'Anemo') return aura === 'Geo' || aura === 'Dendro' ? null : 'swirl';
  if (trigger === 'Geo') return aura === 'Anemo' || aura === 'Dendro' ? null : 'crystallize';
  if (pair('Hydro', 'Pyro')) return 'vaporize';
  if (pair('Pyro', 'Cryo')) return 'melt';
  if (pair('Pyro', 'Electro')) return 'overload';
  if (pair('Hydro', 'Electro')) return 'electrocharged';
  if (pair('Cryo', 'Electro')) return 'superconduct';
  if (pair('Hydro', 'Cryo')) return 'freeze';
  if (pair('Dendro', 'Pyro')) return 'burning';
  if (pair('Dendro', 'Hydro')) return 'bloom';
  if (pair('Dendro', 'Electro')) return 'quicken';
  return null;
}

export function simulateCombat(
  input: CombatAllyInput[],
  enemyDefs: EnemyDef[],
  timeLimit: number,
  seed: number,
  adeptusChoice: string | null = null,
): CombatResult {
  const rng = new Rng(seed);
  const { stats, mods } = buildTeam(input, adeptusChoice);

  const allies: Ally[] = input.map((a, i) => {
    const c = getChar(a.charId);
    const s = stats[i];
    return {
      ...s,
      key: `a${i}`,
      charId: a.charId,
      name: c.name,
      element: c.element,
      role: c.role,
      zone: a.zone,
      hp: s.maxHp,
      baseMaxHp: s.maxHp,
      shield: 0,
      energy: 0,
      attackTimer: 0.5 + i * 0.15,
      skillTimer: 1.5 + i * 0.4,
      normalCount: 0,
      kills: 0,
      alive: true,
    };
  });

  const enemies: Enemy[] = enemyDefs.map((d, i) => ({
    key: `e${i}`,
    def: d,
    name: d.name,
    hp: d.hp,
    maxHp: d.hp,
    attackTimer: 1 + i * 0.3,
    aura: d.element && d.element !== 'Anemo' && d.element !== 'Geo' ? d.element : null,
    auraUntil: Infinity,
    auraLockUntil: 0,
    frozenUntil: 0,
    defDownUntil: 0,
    element: d.element,
    phased: false,
    alive: true,
  }));

  const summons: Summon[] = [];
  const dots: Dot[] = [];
  const dotOwners = new Map<Dot, Ally>();
  const events: CombatEvent[] = [];
  const frames: CombatFrame[] = [];
  const damageByAlly: Record<string, number> = Object.fromEntries(allies.map((a) => [a.key, 0]));
  let t = 0;
  let teamAtkBuffUntil = -1;
  let slowUntil = -1;
  let boreasUsed = false;
  const reactionCounts: Record<string, number> = {};

  const log = (text: string) => {
    if (events.length < 300) events.push({ t: Math.round(t * 10) / 10, text });
  };
  const aliveEnemies = () => enemies.filter((e) => e.alive);
  const frontTarget = () => enemies.find((e) => e.alive);
  const effAtk = (a: Ally) => a.atk * (t < teamAtkBuffUntil ? 1 + ATK_BUFF : 1);

  const applyRaw = (attacker: Ally, target: Enemy, amount: number) => {
    if (!target.alive) return;
    const defMult = t < target.defDownUntil ? 0.8 : 1;
    const dmg = amount * (100 / (100 + target.def.def * defMult)) * (1 + mods.enemyDmgTaken);
    const dealt = Math.min(target.hp, dmg);
    target.hp -= dmg;
    damageByAlly[attacker.key] += dealt;
    if (target.def.phaseElement && !target.phased && target.hp < target.maxHp / 2 && target.hp > 0) {
      target.phased = true;
      target.element = target.def.phaseElement;
      target.aura = target.element;
      target.auraUntil = Infinity;
      log(`${target.name} cambia a ${target.element}`);
    }
    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      attacker.kills++;
      log(`${attacker.name} derrota a ${target.name}`);
      if (mods.iudex && attacker.charId === 'neuvillette') {
        const bonus = Math.min(BOND_VALUES.iudex.max, attacker.kills * BOND_VALUES.iudex.hpPerKill);
        const newMax = Math.round(attacker.baseMaxHp * (1 + bonus));
        attacker.hp += newMax - attacker.maxHp;
        attacker.maxHp = newMax;
      }
    }
  };

  const reactionDamage = (attacker: Ally, mult: number) => effAtk(attacker) * mult * (1 + mods.reactionBonus);

  /** Aplica un elemento y devuelve el multiplicador de daño de la reacción (1 si no hay). */
  const applyElement = (attacker: Ally, target: Enemy, el: Element): number => {
    if (t >= target.auraUntil) target.aura = null;
    const aura = target.aura;
    if (!aura) {
      if (el !== 'Anemo' && el !== 'Geo' && t >= target.auraLockUntil) {
        target.aura = el;
        target.auraUntil = t + AURA_DURATION;
      }
      return 1;
    }
    if (aura === el) {
      if (target.auraUntil !== Infinity) target.auraUntil = t + AURA_DURATION;
      return 1;
    }
    const r = reactionOf(el, aura);
    if (!r) return 1;
    reactionCounts[r] = (reactionCounts[r] ?? 0) + 1;
    if (reactionCounts[r] <= 3 || reactionCounts[r] % 10 === 0) log(`${attacker.name}: ${REACTION_NAMES[r]}`);
    // La reacción consume el aura. Las auras propias de los enemigos vuelven a los 3 s.
    target.aura = null;
    target.auraLockUntil = t + 1;
    target.auraUntil = t + 3;
    const strong = { vaporize: el === 'Hydro', melt: el === 'Pyro' } as Record<string, boolean>;
    const rb = 1 + mods.reactionBonus;
    switch (r) {
      case 'vaporize':
      case 'melt':
        return (strong[r] ? 2 : 1.5) * rb;
      case 'quicken':
        return 1.25 * rb;
      case 'overload':
        for (const e of aliveEnemies()) applyRaw(attacker, e, reactionDamage(attacker, 2) * (1 + mods.overloadDmg));
        return 1;
      case 'bloom':
        for (const e of aliveEnemies()) applyRaw(attacker, e, reactionDamage(attacker, 1.5));
        return 1;
      case 'superconduct':
        for (const e of aliveEnemies()) {
          applyRaw(attacker, e, reactionDamage(attacker, 0.5));
          e.defDownUntil = t + 8;
        }
        return 1;
      case 'swirl':
        for (const e of aliveEnemies()) {
          applyRaw(attacker, e, reactionDamage(attacker, 0.6) * (1 + mods.swirlDmg));
          if (e !== target && !e.aura) {
            e.aura = aura;
            e.auraUntil = t + AURA_DURATION;
          }
        }
        return 1;
      case 'crystallize':
        attacker.shield = Math.max(attacker.shield, attacker.maxHp * 0.15);
        return 1;
      case 'freeze':
        target.frozenUntil = t + (target.def.boss || target.def.elite ? 1 : 2);
        return 1;
      case 'electrocharged':
        dots.push({ target, perSecond: reactionDamage(attacker, 0.4), until: t + 4, timer: 1 });
        dotOwners.set(dots[dots.length - 1], attacker);
        return 1;
      case 'burning':
        dots.push({ target, perSecond: reactionDamage(attacker, 0.25), until: t + 6, timer: 1 });
        dotOwners.set(dots[dots.length - 1], attacker);
        return 1;
    }
    return 1;
  };

  const hit = (attacker: Ally, target: Enemy, mult: number, el: Element | null, kind: 'normal' | 'skill' | 'burst') => {
    if (!target.alive) return;
    let dmg = effAtk(attacker) * mult;
    if (kind === 'normal') dmg *= 1 + attacker.normalDmg;
    if (kind === 'burst') dmg *= 1 + attacker.burstDmg;
    if (rng.next() < attacker.critRate) dmg *= 1 + attacker.critDmg;
    if (el) dmg *= applyElement(attacker, target, el);
    applyRaw(attacker, target, dmg);
  };

  const gainEnergy = (a: Ally, amount: number) => {
    a.energy = Math.min(BURST_COST, a.energy + amount * a.er);
  };

  const castSkill = (a: Ally) => {
    const target = frontTarget();
    if (!target) return;
    if (a.role === 'dano') {
      hit(a, target, 1.8, a.element, 'skill');
    } else if (a.role === 'soporte') {
      const alive = allies.filter((x) => x.alive);
      const low = alive.reduce((m, x) => (x.hp / x.maxHp < m.hp / m.maxHp ? x : m), alive[0]);
      low.hp = Math.min(low.maxHp, low.hp + a.maxHp * 0.15);
      hit(a, target, 0.6, a.element, 'skill');
    } else {
      summons.push({ owner: a, until: t + 8, timer: 1, ticks: 0 });
    }
    gainEnergy(a, ENERGY_PER_SKILL);
  };

  const castBurst = (a: Ally) => {
    a.energy = 0;
    if (a.role === 'soporte') {
      teamAtkBuffUntil = t + 8;
      for (const x of allies) if (x.alive) x.hp = Math.min(x.maxHp, x.hp + a.maxHp * 0.1);
      log(`${a.name} usa su definitiva: +20% ataque al equipo`);
      return;
    }
    const mult = a.role === 'dano' ? 4.5 : 3;
    log(`${a.name} usa su definitiva`);
    for (const e of aliveEnemies()) hit(a, e, mult, a.element, 'burst');
  };

  const damageAlly = (target: Ally, raw: number) => {
    let dmg = raw * (100 / (100 + target.def));
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }
    target.hp -= dmg;
    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      log(`${target.name} cae en combate`);
    }
    if (mods.boreas && !boreasUsed && target.charId === 'varka' && target.alive && target.hp < target.maxHp / 2) {
      boreasUsed = true;
      slowUntil = t + BOND_VALUES.boreas.duration;
      log('Varka invoca a Andrius: los enemigos se ralentizan');
    }
  };

  const snapshot = () => {
    frames.push({
      t: Math.round(t * 10) / 10,
      allies: allies.map((a) => ({ key: a.key, hp: Math.round(a.hp), maxHp: a.maxHp, shield: Math.round(a.shield), energy: Math.round(a.energy) })),
      enemies: enemies.map((e) => ({ key: e.key, hp: Math.round(e.hp), maxHp: e.maxHp, aura: e.aura })),
    });
  };

  snapshot();
  let nextFrame = FRAME_EVERY;
  while (t < timeLimit) {
    if (!enemies.some((e) => e.alive) || !allies.some((a) => a.alive)) break;
    t += DT;

    // Auras propias de los enemigos elementales.
    for (const e of enemies) {
      if (!e.alive) continue;
      if (e.aura && t >= e.auraUntil) e.aura = null;
      if (!e.aura && e.element && e.element !== 'Anemo' && e.element !== 'Geo' && t >= e.auraUntil && t >= e.auraLockUntil) {
        e.aura = e.element;
        e.auraUntil = Infinity;
      }
    }

    const onAlive = allies.some((a) => a.alive && a.zone === 'on');
    for (const a of allies) {
      if (!a.alive) continue;
      gainEnergy(a, ENERGY_PER_SECOND * DT);
      a.skillTimer -= DT;
      if (a.skillTimer <= 0 && frontTarget()) {
        castSkill(a);
        a.skillTimer = a.skillCd;
      }
      if (a.energy >= BURST_COST && frontTarget()) castBurst(a);
      // Ataques normales: los On-Field, o los Off-Field si ya no queda nadie al frente.
      if (a.zone === 'on' || !onAlive) {
        a.attackTimer -= DT * (1 + a.atkSpeed);
        if (a.attackTimer <= 0) {
          const target = frontTarget();
          if (target) {
            a.normalCount++;
            hit(a, target, 1, a.normalCount % 3 === 0 ? a.element : null, 'normal');
            gainEnergy(a, ENERGY_PER_ATTACK);
          }
          a.attackTimer = 1;
        }
      }
    }

    for (const s of summons) {
      if (t > s.until || !s.owner.alive) continue;
      s.timer -= DT;
      if (s.timer <= 0) {
        s.timer = 1;
        s.ticks++;
        const target = frontTarget();
        if (target) hit(s.owner, target, 0.4, s.ticks % 2 === 1 ? s.owner.element : null, 'skill');
      }
    }

    for (const d of dots) {
      if (t > d.until || !d.target.alive) continue;
      d.timer -= DT;
      if (d.timer <= 0) {
        d.timer = 1;
        applyRaw(dotOwners.get(d)!, d.target, d.perSecond);
      }
    }

    const slow = t < slowUntil ? 1 - BOND_VALUES.boreas.slow : 1;
    for (const e of enemies) {
      if (!e.alive || t < e.frozenUntil) continue;
      e.attackTimer -= DT * slow;
      if (e.attackTimer > 0) continue;
      e.attackTimer = e.def.interval;
      const front = allies.filter((a) => a.alive && a.zone === 'on');
      const pool = front.length ? front : allies.filter((a) => a.alive);
      if (!pool.length) break;
      if (e.def.aoe) for (const a of pool) damageAlly(a, e.def.atk);
      else damageAlly(pool[0], e.def.atk);
    }

    if (t >= nextFrame - 1e-9) {
      snapshot();
      nextFrame += FRAME_EVERY;
    }
  }
  snapshot();

  const totalMax = enemies.reduce((s, e) => s + e.maxHp, 0);
  const dealt = enemies.reduce((s, e) => s + (e.maxHp - Math.max(0, e.hp)), 0);
  const won = enemies.every((e) => !e.alive);
  return {
    won,
    completion: won ? 1 : Math.min(1, dealt / totalMax),
    duration: Math.round(t * 10) / 10,
    frames,
    events,
    allyInfo: allies.map((a, i) => ({ key: a.key, charId: a.charId, name: a.name, element: a.element, zone: a.zone, tier: input[i].tier })),
    enemyInfo: enemies.map((e) => ({ key: e.key, name: e.name, element: e.def.element, boss: !!e.def.boss, elite: !!e.def.elite })),
    damageByAlly,
  };
}
