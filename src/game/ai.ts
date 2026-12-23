import { DOMAIN_COST, hpPct, legalMoves, strikeBase, techCost, techniqueBase } from "./engine";
import { Rng } from "./rng";
import type { BattleState, FighterState, MoveId, Side } from "./types";

export interface Intent {
  move: MoveId;
  seed: number;
}

const expected = (base: number, a: FighterState, d: FighterState) =>
  base * (1 - (d.defense - 60) * 0.004) * (a.domainTurns > 0 ? 1.3 : 1);

/** Weighted policy. difficulty in [0,1]: chance to play the best-scored move instead of a weighted roll. */
export function chooseIntent(s: BattleState, side: Side, difficulty: number): Intent {
  const rng = new Rng(s.seed);
  const legal = legalMoves(s, side);
  if (legal.length === 1) return { move: legal[0], seed: rng.seed };

  const me = s.fighters[side];
  const opp = s.fighters[side === 0 ? 1 : 0];
  const oppThreat = opp.ce >= techCost(opp) || (opp.def.kit.domain !== null && !opp.domainUsed && opp.ce >= DOMAIN_COST);
  const oppDomain = opp.domainTurns > 0;
  const lowHp = hpPct(me) < 0.4;

  const score: Partial<Record<MoveId, number>> = {
    strike: 35,
    guard: oppDomain ? 2 : oppThreat ? 48 + (lowHp ? 20 : 0) : 18,
    focus: oppDomain ? 1 : me.ce < 40 && !lowHp ? 42 : me.ce > 70 ? 4 : 20,
    technique: 55,
    domain: 100,
    ultimate: 92,
  };
  if (expected(strikeBase(me.power) * 0.88, me, opp) >= opp.hp) score.strike = 97;
  if (expected(techniqueBase(me.power) * 0.88, me, opp) >= opp.hp && legal.includes("technique")) {
    score.technique = Math.max(score.technique ?? 0, 96);
  }

  const options = legal.map((m) => ({ m, w: Math.max(1, score[m] ?? 1) }));
  if (rng.chance(Math.max(0, Math.min(1, difficulty)))) {
    const best = Math.max(...options.map((o) => o.w));
    const top = options.filter((o) => o.w === best);
    return { move: rng.pick(top).m, seed: rng.seed };
  }
  const total = options.reduce((t, o) => t + o.w, 0);
  let roll = rng.next() * total;
  for (const o of options) {
    roll -= o.w;
    if (roll <= 0) return { move: o.m, seed: rng.seed };
  }
  return { move: options[options.length - 1].m, seed: rng.seed };
}

/** Declares the enemy's intent for the coming turn. Pure. */
export function planEnemy(s: BattleState, difficulty: number): BattleState {
  const { move, seed } = chooseIntent(s, 1, difficulty);
  return { ...s, intent: move, seed };
}
