import { Rng } from "./rng";
import { getFighter } from "./roster";
import type {
  BattleState, DamageSource, FighterState, Mods, MoveId, Side, StatusKind, TurnEvent, TurnResult,
} from "./types";

// ---------- tuning ----------

export const TURN_CAP = 30;
export const CE_MAX = 100;
export const CE_START = 30;
export const CE_REGEN = 10;
export const TECH_COST = 35;
export const DOMAIN_COST = 100;
export const ULT_COST = 80;
export const DOMAIN_TURNS = 3;
export const DOMAIN_TICK = 8;
export const DOMAIN_OPEN_HIT = 25;
export const STUN_CHANCE = 0.4;
export const BLACK_FLASH_MULT = 2.5;
export const AI_BLACK_FLASH = { base: 0.08, kit: 0.18 } as const;

const STATUS_TURNS: Record<StatusKind, number> = { bleed: 3, burn: 3, weaken: 2 };
const STATUS_TICK: Partial<Record<StatusKind, number>> = { bleed: 6, burn: 5 };

export const strikeBase = (power: number) => 10 + power * 0.12;
export const techniqueBase = (power: number) => 18 + power * 0.22;
export const techCost = (f: FighterState) => Math.max(10, TECH_COST + f.mods.techCostDelta);

export const DEFAULT_MODS: Mods = {
  maxHpBonus: 0, strikeMult: 1, techMult: 1, techCostDelta: 0, startCe: 0,
  ceRegen: 0, riposteMult: 1, bfWindow: 0, lifesteal: 0, rct: 0,
};

// ---------- setup ----------

export interface CreateBattleOptions {
  playerId: string;
  enemyId: string;
  seed: number;
  playerMods?: Partial<Mods>;
  enemyMods?: Partial<Mods>;
  enemyScale?: number;
  playerHp?: number;
}

function makeFighter(id: string, mods: Partial<Mods> | undefined, scale: number, hp?: number): FighterState {
  const def = getFighter(id);
  const m: Mods = { ...DEFAULT_MODS, ...mods };
  const defense = Math.round(def.defense * scale);
  const maxHp = 100 + Math.round(defense / 2) + m.maxHpBonus;
  return {
    def,
    power: Math.round(def.power * scale),
    defense,
    speed: Math.round(def.speed * scale),
    maxHp,
    hp: hp === undefined ? maxHp : Math.max(1, Math.min(maxHp, Math.round(hp))),
    ce: Math.min(CE_MAX, CE_START + m.startCe),
    statuses: [],
    stunned: false,
    stunImmune: false,
    domainUsed: false,
    domainTurns: 0,
    ultimateUsed: false,
    mods: m,
  };
}

export function createBattle(o: CreateBattleOptions): BattleState {
  return {
    seed: o.seed | 0,
    turn: 1,
    fighters: [
      makeFighter(o.playerId, o.playerMods, 1, o.playerHp),
      makeFighter(o.enemyId, o.enemyMods, o.enemyScale ?? 1),
    ],
    intent: null,
    winner: null,
    stats: { damageDealt: [0, 0], maxHit: [0, 0], blackFlashes: [0, 0], domainClash: false },
  };
}

// ---------- rules queries ----------

export function legalMoves(s: BattleState, side: Side): MoveId[] {
  const f = s.fighters[side];
  if (f.stunned) return ["stunned"];
  const moves: MoveId[] = ["strike", "guard", "focus"];
  if (f.ce >= techCost(f)) moves.push("technique");
  if (f.def.kit.domain && !f.domainUsed && f.ce >= DOMAIN_COST) moves.push("domain");
  if (!f.def.kit.domain && f.def.kit.ultimate && !f.ultimateUsed && f.ce >= ULT_COST) moves.push("ultimate");
  return moves;
}

export function moveLabel(f: FighterState, move: MoveId): string {
  switch (move) {
    case "strike": return "Cios";
    case "technique": return f.def.kit.technique;
    case "guard": return "Blok";
    case "focus": return "Skupienie";
    case "domain": return `Rozszerzenie Domeny: ${f.def.kit.domain ?? ""}`;
    case "ultimate": return f.def.kit.ultimate ?? "Ultimate";
    case "stunned": return "Ogłuszony";
  }
}

export const hasStatus = (f: FighterState, k: StatusKind) => f.statuses.some((x) => x.kind === k);
export const hpPct = (f: FighterState) => f.hp / f.maxHp;

// ---------- resolution ----------

const ATTACKS: ReadonlySet<MoveId> = new Set(["strike", "technique", "domain", "ultimate"]);
const other = (side: Side): Side => (side === 0 ? 1 : 0);

export interface ResolveOptions {
  /** Player hit the Black Flash timing window (only meaningful with "strike"). */
  blackFlash?: boolean;
}

export function resolveTurn(input: BattleState, playerMove: MoveId, opts: ResolveOptions = {}): TurnResult {
  if (input.winner !== null) throw new Error("Battle is over");
  if (input.intent === null) throw new Error("Enemy intent must be declared before resolving a turn");
  if (!legalMoves(input, 0).includes(playerMove)) throw new Error(`Illegal player move: ${playerMove}`);
  if (!legalMoves(input, 1).includes(input.intent)) throw new Error(`Illegal enemy intent: ${input.intent}`);

  const s: BattleState = structuredClone(input);
  const rng = new Rng(s.seed);
  const events: TurnEvent[] = [];
  const moves: [MoveId, MoveId] = [playerMove, input.intent];
  const guarding: [boolean, boolean] = [moves[0] === "guard", moves[1] === "guard"];
  const focusing: [boolean, boolean] = [moves[0] === "focus", moves[1] === "focus"];
  const focusInterrupted: [boolean, boolean] = [false, false];
  const skipAction: [boolean, boolean] = [false, false];

  const damage = (target: Side, amount: number, source: DamageSource, extra: Partial<Extract<TurnEvent, { kind: "damage" }>> = {}) => {
    const f = s.fighters[target];
    const dealt = Math.max(0, Math.min(f.hp, amount));
    f.hp -= dealt;
    events.push({ kind: "damage", target, amount, source, ...extra });
    const by = other(target);
    s.stats.damageDealt[by] += dealt;
    s.stats.maxHit[by] = Math.max(s.stats.maxHit[by], amount);
    if (f.hp <= 0 && s.winner === null) {
      s.winner = by;
      events.push({ kind: "ko", side: target });
    }
  };

  const heal = (side: Side, amount: number) => {
    const f = s.fighters[side];
    const gained = Math.min(f.maxHp - f.hp, Math.round(amount));
    if (gained > 0) {
      f.hp += gained;
      events.push({ kind: "heal", side, amount: gained });
    }
  };

  const gainCe = (side: Side, amount: number) => {
    const f = s.fighters[side];
    f.ce = Math.max(0, Math.min(CE_MAX, f.ce + amount));
  };

  const fresh: [Set<StatusKind>, Set<StatusKind>] = [new Set(), new Set()];
  const applyStatus = (target: Side, kind: StatusKind) => {
    const f = s.fighters[target];
    fresh[target].add(kind);
    const existing = f.statuses.find((x) => x.kind === kind);
    if (existing) existing.turns = Math.max(existing.turns, STATUS_TURNS[kind]);
    else f.statuses.push({ kind, turns: STATUS_TURNS[kind] });
    events.push({ kind: "status", target, status: kind });
  };

  interface HitSpec {
    base: number;
    source: DamageSource;
    sureHit?: boolean;
    pierce?: boolean;
    blackFlash?: boolean;
    rolls: { dodge: number; variance: number };
  }

  /** Returns damage dealt (0 when dodged). */
  const hit = (by: Side, spec: HitSpec): number => {
    const a = s.fighters[by];
    const target = other(by);
    const d = s.fighters[target];
    const domainActive = a.domainTurns > 0 && (spec.source === "strike" || spec.source === "technique");
    const sureHit = spec.sureHit || domainActive;
    const dodgeable = !sureHit && (spec.source === "strike" || spec.source === "technique") && !focusing[target];
    const dodgeChance = Math.min(0.15, Math.max(0, (d.speed - a.speed) * 0.006));
    if (dodgeable && spec.rolls.dodge < dodgeChance) {
      events.push({ kind: "dodge", side: target });
      return 0;
    }
    let dmg = spec.base * (0.88 + 0.24 * spec.rolls.variance);
    if (hasStatus(a, "weaken")) dmg *= 0.7;
    if (spec.source === "strike") dmg *= a.mods.strikeMult;
    if (spec.source === "technique") dmg *= a.mods.techMult;
    if (domainActive) dmg *= 1.3;
    dmg *= 1 - (d.defense - 60) * 0.004;
    if (focusing[target]) dmg *= 1.25;
    let guarded = false;
    if (guarding[target] && !sureHit) {
      dmg *= spec.pierce ? 0.65 : 0.3;
      guarded = true;
    }
    if (spec.blackFlash) dmg *= BLACK_FLASH_MULT;
    const amount = Math.max(1, Math.round(dmg));
    damage(target, amount, spec.source, {
      ...(spec.blackFlash ? { blackFlash: true } : {}),
      ...(sureHit ? { sureHit: true } : {}),
      ...(guarded ? { guarded: true } : {}),
    });
    return amount;
  };

  const openDomain = (side: Side) => {
    const f = s.fighters[side];
    f.domainTurns = DOMAIN_TURNS;
    events.push({ kind: "domainOpen", side, name: f.def.kit.domain ?? "" });
    hit(side, { base: DOMAIN_OPEN_HIT, source: "domain", sureHit: true, rolls: { dodge: 1, variance: 0.5 } });
  };

  const clashDomains = (side: Side, clashRoll: number) => {
    const a = s.fighters[side];
    const b = s.fighters[other(side)];
    const score = (f: FighterState, r: number) => f.power + hpPct(f) * 100 + r * 10;
    const winner: Side = score(a, clashRoll) >= score(b, 1 - clashRoll) ? side : other(side);
    const loser = other(winner);
    s.stats.domainClash = true;
    events.push({ kind: "domainClash", winner, loser });
    const lf = s.fighters[loser];
    lf.domainUsed = true;
    if (lf.domainTurns > 0) {
      lf.domainTurns = 0;
      events.push({ kind: "domainEnd", side: loser });
    }
    skipAction[loser] = true; // a domain declared this turn is shattered before it acts
    skipAction[winner] = true; // the winner's domain opens here; its own declared action is spent
    openDomain(winner);
  };

  // 1. announce, pay costs, stunned fighters lose the turn
  const orderRoll = rng.next();
  ([0, 1] as Side[]).forEach((side) => {
    const f = s.fighters[side];
    const m = moves[side];
    events.push({ kind: "move", side, move: m, label: moveLabel(f, m) });
    if (m === "stunned") events.push({ kind: "stunned", side });
    if (m === "technique") f.ce -= techCost(f);
    if (m === "domain") { f.ce -= DOMAIN_COST; f.domainUsed = true; }
    if (m === "ultimate") { f.ce -= ULT_COST; f.ultimateUsed = true; }
  });

  // 2. attacks by speed
  const attackers = ([0, 1] as Side[]).filter((side) => ATTACKS.has(moves[side]));
  attackers.sort((x, y) => {
    const dv = s.fighters[y].speed - s.fighters[x].speed;
    if (dv !== 0) return dv;
    return orderRoll < 0.5 ? x - y : y - x;
  });

  for (const side of attackers) {
    // fixed roll budget per attack keeps outcomes stable across move combinations
    const rolls = { dodge: rng.next(), variance: rng.next(), bf: rng.next(), effect: rng.next() };
    if (s.winner !== null || skipAction[side]) continue;
    const a = s.fighters[side];
    const target = other(side);
    const m = moves[side];

    if (m === "strike") {
      const bf = side === 0
        ? !!opts.blackFlash
        : rolls.bf < (a.def.kit.blackFlash ? AI_BLACK_FLASH.kit : AI_BLACK_FLASH.base);
      const dealt = hit(side, { base: strikeBase(a.power), source: "strike", blackFlash: bf, rolls });
      if (dealt > 0) {
        if (bf) s.stats.blackFlashes[side] += 1;
        gainCe(side, bf ? 20 : 8);
        if (focusing[target]) focusInterrupted[target] = true;
        if (a.mods.lifesteal > 0) heal(side, dealt * a.mods.lifesteal);
      }
    } else if (m === "technique") {
      const effect = a.def.kit.effect;
      const sure = a.domainTurns > 0;
      const dealt = hit(side, { base: techniqueBase(a.power), source: "technique", pierce: effect === "pierce", rolls });
      if (dealt > 0 && s.winner === null) {
        if (effect === "bleed" || effect === "burn" || effect === "weaken") applyStatus(target, effect);
        if (effect === "stun" && !s.fighters[target].stunImmune && rolls.effect < STUN_CHANCE) {
          s.fighters[target].stunned = true;
          events.push({ kind: "status", target, status: "stun" });
        }
      }
      if (guarding[target] && !sure && dealt > 0 && s.winner === null) {
        const d = s.fighters[target];
        events.push({ kind: "riposte", side: target });
        const amt = strikeBase(d.power) * 0.6 * d.mods.riposteMult * (1 - (a.defense - 60) * 0.004);
        damage(side, Math.max(1, Math.round(amt)), "riposte");
      }
    } else if (m === "ultimate") {
      hit(side, { base: techniqueBase(a.power) * 2.2, source: "ultimate", sureHit: true, rolls });
    } else if (m === "domain") {
      const rival = s.fighters[target];
      const rivalDeclaring = moves[target] === "domain" && !skipAction[target];
      if (rivalDeclaring || rival.domainTurns > 0) clashDomains(side, rolls.effect);
      else openDomain(side);
    }
  }

  // 3. end of turn
  if (s.winner === null) {
    ([0, 1] as Side[]).forEach((side) => {
      if (focusing[side]) {
        const gained = focusInterrupted[side] ? 10 : 40;
        gainCe(side, gained);
        events.push({ kind: "focus", side, gained, interrupted: focusInterrupted[side] });
      }
      if (guarding[side]) gainCe(side, 15);
    });
  }
  for (const side of [0, 1] as Side[]) {
    if (s.winner !== null) break;
    const f = s.fighters[side];
    for (const st of f.statuses) {
      const tick = STATUS_TICK[st.kind];
      if (tick && s.winner === null) damage(side, tick, st.kind as DamageSource, { sureHit: true });
      if (tick || !fresh[side].has(st.kind)) st.turns -= 1; // a fresh debuff counts from next turn
    }
    f.statuses = f.statuses.filter((x) => x.turns > 0);
  }
  for (const side of [0, 1] as Side[]) {
    const f = s.fighters[side];
    if (f.domainTurns > 0) {
      if (s.winner === null) damage(other(side), DOMAIN_TICK, "domainTick", { sureHit: true });
      f.domainTurns -= 1;
      if (f.domainTurns === 0) events.push({ kind: "domainEnd", side });
    }
  }
  if (s.winner === null) {
    ([0, 1] as Side[]).forEach((side) => {
      const f = s.fighters[side];
      if (f.mods.rct > 0 && hpPct(f) < 0.35) heal(side, f.mods.rct);
      gainCe(side, CE_REGEN + f.mods.ceRegen);
      if (moves[side] === "stunned") {
        f.stunned = false;
        f.stunImmune = true;
      } else if (!f.stunned) {
        f.stunImmune = false;
      }
    });
  }

  if (s.winner === null && s.turn >= TURN_CAP) {
    s.winner = hpPct(s.fighters[0]) >= hpPct(s.fighters[1]) ? 0 : 1;
    events.push({ kind: "ko", side: other(s.winner) });
  }

  s.turn += 1;
  s.intent = null;
  s.seed = rng.seed;
  return { state: s, events };
}
