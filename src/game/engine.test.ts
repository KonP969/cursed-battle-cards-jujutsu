import { describe, expect, it } from "vitest";
import { createBattle, legalMoves, resolveTurn, strikeBase, techniqueBase, TURN_CAP } from "./engine";
import type { BattleState, MoveId, TurnEvent } from "./types";

// Yuji (1): no domain, ultimate, blackFlash. Megumi (2): domain, bleed. Gojo (4): domain, stun.
// Toji (9): fastest non-special, ultimate.
const setup = (playerId = "1", enemyId = "2", seed = 1234): BattleState =>
  createBattle({ playerId, enemyId, seed });

const play = (s: BattleState, p: MoveId, e: MoveId, blackFlash = false) => {
  s.intent = e;
  return resolveTurn(s, p, { blackFlash });
};

const dmgTo = (events: TurnEvent[], target: 0 | 1, source?: string) =>
  events
    .filter((e): e is Extract<TurnEvent, { kind: "damage" }> => e.kind === "damage")
    .filter((e) => e.target === target && (!source || e.source === source))
    .reduce((sum, e) => sum + e.amount, 0);

describe("createBattle", () => {
  it("derives HP from defense and starts with 30 CE", () => {
    const s = setup();
    const [p, e] = s.fighters;
    expect(p.maxHp).toBe(100 + Math.round(75 / 2));
    expect(p.hp).toBe(p.maxHp);
    expect(e.maxHp).toBe(100 + Math.round(78 / 2));
    expect(p.ce).toBe(30);
    expect(s.turn).toBe(1);
    expect(s.winner).toBeNull();
  });

  it("applies run mods and carried HP", () => {
    const s = createBattle({ playerId: "1", enemyId: "2", seed: 1, playerMods: { maxHpBonus: 15, startCe: 25 }, playerHp: 50 });
    expect(s.fighters[0].maxHp).toBe(100 + Math.round(75 / 2) + 15);
    expect(s.fighters[0].hp).toBe(50);
    expect(s.fighters[0].ce).toBe(55);
  });

  it("scales enemy stats", () => {
    const s = createBattle({ playerId: "1", enemyId: "2", seed: 1, enemyScale: 1.3 });
    expect(s.fighters[1].power).toBe(Math.round(82 * 1.3));
  });
});

describe("resolveTurn basics", () => {
  it("is deterministic for the same seed and moves", () => {
    const a = play(setup(), "strike", "strike");
    const b = play(setup(), "strike", "strike");
    expect(a).toEqual(b);
  });

  it("does not mutate the input state", () => {
    const s = setup();
    s.intent = "strike";
    const before = JSON.stringify(s);
    resolveTurn(s, "strike");
    expect(JSON.stringify(s)).toBe(before);
  });

  it("strike damage is near the formula and grants CE", () => {
    const { state, events } = play(setup(), "strike", "focus");
    const dealt = dmgTo(events, 1, "strike");
    // focus increases damage taken by 25%, defense 78 reduces by ~7%
    const expected = strikeBase(85) * 1.25 * (1 - (78 - 60) * 0.004);
    expect(dealt).toBeGreaterThanOrEqual(Math.floor(expected * 0.88));
    expect(dealt).toBeLessThanOrEqual(Math.ceil(expected * 1.12));
    expect(state.fighters[0].ce).toBe(30 + 8 + 10);
    expect(state.turn).toBe(2);
    expect(state.intent).toBeNull();
  });

  it("guard cuts strike damage by ~70% and grants CE", () => {
    const open = dmgTo(play(setup(), "strike", "focus").events, 1, "strike") / 1.25;
    const r = play(setup(), "strike", "guard");
    const guarded = dmgTo(r.events, 1, "strike");
    expect(Math.abs(guarded - open * 0.3)).toBeLessThanOrEqual(1.5);
    expect(r.state.fighters[1].ce).toBe(30 + 15 + 10);
  });

  it("guard against a technique triggers a riposte", () => {
    const s = setup();
    s.fighters[0].ce = 50;
    const { events, state } = play(s, "technique", "guard");
    expect(events.some((e) => e.kind === "riposte" && e.side === 1)).toBe(true);
    expect(dmgTo(events, 0, "riposte")).toBeGreaterThan(0);
    expect(state.fighters[0].ce).toBe(50 - 35 + 10);
  });

  it("focus gives +40 CE, a strike interrupts it to +10", () => {
    const calm = play(setup(), "focus", "guard");
    expect(calm.state.fighters[0].ce).toBe(30 + 40 + 10);
    const hit = play(setup(), "focus", "strike");
    const f = hit.events.find((e) => e.kind === "focus");
    expect(f).toMatchObject({ interrupted: true, gained: 10 });
    expect(hit.state.fighters[0].ce).toBe(30 + 10 + 10);
  });

  it("rejects illegal moves", () => {
    const s = setup();
    s.fighters[0].ce = 20;
    expect(legalMoves(s, 0)).not.toContain("technique");
    s.intent = "strike";
    expect(() => resolveTurn(s, "technique")).toThrow(/illegal/i);
  });

  it("requires a declared intent", () => {
    expect(() => resolveTurn(setup(), "strike")).toThrow(/intent/i);
  });
});

describe("Black Flash", () => {
  it("multiplies strike damage by 2.5 and grants extra CE", () => {
    const normal = dmgTo(play(setup(), "strike", "guard").events, 1, "strike");
    const r = play(setup(), "strike", "guard", true);
    const bf = r.events.find((e) => e.kind === "damage" && e.target === 1);
    expect(bf).toMatchObject({ blackFlash: true });
    expect(Math.abs(dmgTo(r.events, 1, "strike") - normal * 2.5)).toBeLessThanOrEqual(2);
    expect(r.state.fighters[0].ce).toBe(30 + 20 + 10);
    expect(r.state.stats.blackFlashes[0]).toBe(1);
  });

  it("is ignored for non-strike moves", () => {
    const r = play(setup(), "guard", "guard", true);
    expect(r.state.stats.blackFlashes[0]).toBe(0);
  });
});

describe("techniques and statuses", () => {
  it("technique deals more than strike and applies bleed", () => {
    const s = setup("2", "1");
    s.fighters[0].ce = 40;
    const { events, state } = play(s, "technique", "guard");
    expect(events.some((e) => e.kind === "status" && e.target === 1 && e.status === "bleed")).toBe(true);
    expect(state.fighters[1].statuses.find((x) => x.kind === "bleed")).toBeDefined();
    expect(dmgTo(events, 1, "bleed")).toBe(6);
  });

  it("technique base is larger than strike base", () => {
    expect(techniqueBase(80)).toBeGreaterThan(strikeBase(80) * 1.5);
  });

  it("a stunned fighter can only be stunned, then becomes immune once", () => {
    const s = setup();
    s.fighters[1].stunned = true;
    expect(legalMoves(s, 1)).toEqual(["stunned"]);
    const { events, state } = play(s, "strike", "stunned");
    expect(events.some((e) => e.kind === "stunned" && e.side === 1)).toBe(true);
    expect(state.fighters[1].stunned).toBe(false);
    expect(state.fighters[1].stunImmune).toBe(true);
  });

  it("weaken applied this turn lasts through the next two turns", () => {
    const s = setup("1", "2"); // Yuji technique applies weaken
    s.fighters[0].ce = 60;
    const r = play(s, "technique", "focus");
    expect(r.state.fighters[1].statuses.find((x) => x.kind === "weaken")?.turns).toBe(2);
  });

  it("weaken reduces outgoing damage", () => {
    const base = dmgTo(play(setup(), "strike", "focus").events, 1, "strike");
    const s = setup();
    s.fighters[0].statuses.push({ kind: "weaken", turns: 2 });
    const weak = dmgTo(play(s, "strike", "focus").events, 1, "strike");
    expect(Math.abs(weak - base * 0.7)).toBeLessThanOrEqual(1.5);
  });
});

describe("Domain Expansion and ultimate", () => {
  it("opens once, hits, and makes attacks sure-hit through guard", () => {
    const s = setup("2", "1");
    s.fighters[0].ce = 100;
    expect(legalMoves(s, 0)).toContain("domain");
    const r = play(s, "domain", "guard");
    expect(r.events.some((e) => e.kind === "domainOpen" && e.side === 0)).toBe(true);
    const f = r.state.fighters[0];
    expect(f.domainUsed).toBe(true);
    expect(f.domainTurns).toBe(2); // 3 turns, one ticked at end of this turn
    expect(dmgTo(r.events, 1, "domainTick")).toBe(8);

    r.state.intent = "guard";
    const r2 = resolveTurn(r.state, "strike");
    const hit = r2.events.find((e) => e.kind === "damage" && e.source === "strike");
    expect(hit).toMatchObject({ sureHit: true });
    expect((hit as { guarded?: boolean }).guarded).toBeFalsy();

    r2.state.fighters[0].ce = 100;
    expect(legalMoves(r2.state, 0)).not.toContain("domain");
  });

  it("two domains in one turn clash and only one survives", () => {
    const s = setup("2", "4");
    s.fighters[0].ce = 100;
    s.fighters[1].ce = 100;
    const r = play(s, "domain", "domain");
    const clash = r.events.find((e) => e.kind === "domainClash");
    expect(clash).toBeDefined();
    const alive = r.state.fighters.filter((f) => f.domainTurns > 0);
    expect(alive).toHaveLength(1);
    expect(r.state.stats.domainClash).toBe(true);
  });

  it("a clash opens the winner's domain exactly once, even when the winner is slower", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = createBattle({ playerId: "2", enemyId: "12", seed }); // Megumi (75) vs Mahito (82)
      s.fighters[0].ce = 100;
      s.fighters[1].ce = 100;
      s.fighters[1].hp = Math.round(s.fighters[1].maxHp / 2);
      const r = play(s, "domain", "domain");
      expect(r.events.filter((e) => e.kind === "domainOpen")).toHaveLength(1);
      expect(r.events.filter((e) => e.kind === "damage" && e.source === "domain")).toHaveLength(1);
    }
  });

  it("ultimate is for domain-less kits, ignores guard and does not trigger riposte", () => {
    const s = setup("1", "2");
    s.fighters[0].ce = 80;
    expect(legalMoves(s, 0)).toContain("ultimate");
    expect(legalMoves(s, 0)).not.toContain("domain");
    const r = play(s, "ultimate", "guard");
    expect(dmgTo(r.events, 1, "ultimate")).toBeGreaterThan(techniqueBase(85) * 1.6);
    expect(r.events.some((e) => e.kind === "riposte")).toBe(false);
    r.state.fighters[0].ce = 100;
    expect(legalMoves(r.state, 0)).not.toContain("ultimate");
  });
});

describe("ending the battle", () => {
  it("a KO ends the fight and the KO'd fighter does not act", () => {
    const s = setup("9", "1"); // Toji (97) is faster than Yuji (80)
    s.fighters[1].hp = 1;
    s.fighters[0].hp = 1;
    const r = play(s, "strike", "strike");
    expect(r.state.winner).toBe(0);
    expect(r.events.some((e) => e.kind === "ko" && e.side === 1)).toBe(true);
    expect(dmgTo(r.events, 0)).toBe(0);
  });

  it("turn cap decides by HP percentage", () => {
    const s = setup();
    s.turn = TURN_CAP;
    s.fighters[1].hp = 10;
    const r = play(s, "guard", "guard");
    expect(r.state.winner).toBe(0);
  });

  it("refuses to resolve a finished battle", () => {
    const s = setup();
    s.winner = 0;
    s.intent = "strike";
    expect(() => resolveTurn(s, "strike")).toThrow(/over/i);
  });
});
