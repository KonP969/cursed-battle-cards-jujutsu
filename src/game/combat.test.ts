import { describe, expect, it } from "vitest";
import { botAction } from "./bot";
import { starterDeck } from "./cards";
import {
  AP_PER_TURN, applyAction, CE_PER_CARD, createCombat, endTurn, HAND_SIZE, playCard, replay,
} from "./combat";
import { Rng } from "./rng";
import type { Action, CardInst, Combat, CombatEvent } from "./types";

const make = (playerId = "1", enemyId = "7", deck?: string[], seed = 11): Combat =>
  createCombat({ playerId, enemyId, seed, deck: deck ?? starterDeck(playerId) });

/** Puts specific cards in hand (replacing it) for focused tests. */
function withHand(c: Combat, ids: string[]): Combat {
  const s = structuredClone(c);
  s.player.hand = ids.map((id, i): CardInst => ({ uid: 900 + i, id }));
  return s;
}
const dmgTo = (ev: CombatEvent[], t: 0 | 1) =>
  ev.reduce((n, e) => n + (e.kind === "damage" && e.target === t ? e.amount : 0), 0);

describe("setup", () => {
  it("starts turn 1 with 3 AP and a 4-card hand drawn from the deck", () => {
    const c = make();
    expect(c.turn).toBe(1);
    expect(c.player.ap).toBe(AP_PER_TURN);
    expect(c.player.hand).toHaveLength(HAND_SIZE);
    expect(c.player.hand.length + c.player.draw.length).toBe(starterDeck("1").length);
    expect(c.enemy.intent.kind).not.toBe("stunned");
  });

  it("is deterministic", () => {
    expect(make()).toEqual(make());
  });
});

describe("playing cards", () => {
  it("costs AP, deals damage, grants energy and moves the card to discard", () => {
    const c = withHand(make(), ["cios"]);
    const r = playCard(c, 900);
    expect(r.state.player.ap).toBe(2);
    expect(dmgTo(r.events, 1)).toBe(6);
    expect(r.state.player.ce).toBe(CE_PER_CARD);
    expect(r.state.player.discard.map((x) => x.id)).toContain("cios");
    expect(r.state.player.hand).toHaveLength(0);
  });

  it("refuses unaffordable cards and does not mutate input", () => {
    const c = withHand(make(), ["miazdzacy"]);
    c.player.ap = 1;
    const before = JSON.stringify(c);
    expect(() => playCard(c, 900)).toThrow(/AP/);
    expect(JSON.stringify(c)).toBe(before);
  });

  it("block absorbs enemy damage and resets next turn", () => {
    let c = withHand(make("1", "7"), ["blok", "blok"]);
    c.enemy.intent = { ...c.enemy.intent, kind: "attack", label: "Atak", damage: 10, hits: 1, pierce: false, apply: [], block: 0, strength: 0, stunPlayer: false };
    c = playCard(c, 900).state;
    c = playCard(c, 901).state;
    const hp = c.player.hp;
    const r = endTurn(c);
    expect(r.state.player.hp).toBe(hp); // 12 block vs 10
    expect(r.state.player.block).toBe(0);
  });

  it("Black Flash multiplies the hit by 2.5 and builds a streak", () => {
    const c = withHand(make("1", "7"), ["piesc", "kontra"]);
    const r = playCard(c, 900, { blackFlash: true });
    expect(dmgTo(r.events, 1)).toBe(Math.round(7 * 2.5));
    expect(r.state.player.bfStreak).toBe(1);
    // streak adds +3 to the next attack (Kontra is not a Black Flash card, so it keeps the streak)
    const r2 = playCard(r.state, 901);
    expect(dmgTo(r2.events, 1)).toBe(5 + 2);
  });

  it("a missed Black Flash resets the streak", () => {
    const c = withHand(make("1", "7"), ["piesc"]);
    c.player.bfStreak = 2;
    expect(playCard(c, 900, { blackFlash: false }).state.player.bfStreak).toBe(0);
  });
});

describe("combos", () => {
  it("Gojo: Blue + Red in one turn creates Hollow Purple", () => {
    const c = withHand(make("4", "7", starterDeck("4")), ["blekit", "czerwien"]);
    const r1 = playCard(c, 900);
    const r2 = playCard(r1.state, 901);
    expect(r2.state.player.hand.map((h) => h.id)).toContain("purpura");
  });

  it("Gojo: Infinity nullifies the next enemy action", () => {
    const c = withHand(make("4", "7", starterDeck("4")), ["nieskonczonosc"]);
    c.enemy.intent = { ...c.enemy.intent, kind: "attack", damage: 30, hits: 1, pierce: false, apply: [] };
    const hp = c.player.hp;
    const r = endTurn(playCard(c, 900).state);
    expect(r.events.some((e) => e.kind === "nullified")).toBe(true);
    expect(r.state.player.hp).toBe(hp);
  });

  it("Nobara: Resonance detonates every nail", () => {
    let c = withHand(make("3", "7", starterDeck("3")), ["gwozdzie", "rezonans"]);
    c.player.ap = 5;
    c = playCard(c, 900).state;
    expect(c.enemy.st.nails).toBe(3);
    const r = playCard(c, 901);
    expect(dmgTo(r.events, 1)).toBe(15);
    expect(r.state.enemy.st.nails).toBe(0);
  });

  it("Megumi: summons strike at the end of every turn until they expire", () => {
    const c = withHand(make("2", "7", starterDeck("2")), ["psy"]);
    const r = endTurn(playCard(c, 900).state);
    expect(r.events.some((e) => e.kind === "damage" && e.source === "Psy Wilcze")).toBe(true);
    expect(r.state.player.summons[0].turns).toBe(2);
  });

  it("Sukuna: Dismantle hits harder the more HP the enemy lost", () => {
    const c = withHand(make("5", "7", starterDeck("5")), ["rozciecie"]);
    const fresh = dmgTo(playCard(c, 900).events, 1);
    c.enemy.hp = Math.round(c.enemy.maxHp * 0.3);
    const hurt = dmgTo(playCard(c, 900).events, 1);
    expect(fresh).toBe(5);
    expect(hurt).toBe(5 + Math.floor((1 - c.enemy.hp / c.enemy.maxHp) * 20));
    expect(hurt).toBeGreaterThanOrEqual(18);
  });

  it("stun cancels the declared enemy move", () => {
    const c = withHand(make("7", "1", starterDeck("7")), ["tech-7"]);
    const r = playCard(c, 900);
    expect(r.state.enemy.intent.kind).toBe("stunned");
    const after = endTurn(r.state);
    expect(dmgTo(after.events, 0)).toBe(0);
    expect(after.state.enemy.stunImmune).toBe(true);
  });
});

describe("energy, domain and ultimate", () => {
  it("reaching 100 energy adds the domain card once", () => {
    const c = withHand(make("2", "7", starterDeck("2")), ["skupienie"]);
    c.player.ce = 90;
    const r = playCard(c, 900);
    expect(r.state.player.hand.some((h) => h.id === "domena")).toBe(true);
    expect(r.state.player.specialGranted).toBe(true);
  });

  it("domain makes attacks ignore block and adds a tick", () => {
    let c = withHand(make("2", "7", starterDeck("2")), ["domena", "cios"]);
    c.enemy.block = 50;
    c = playCard(c, 900).state;
    expect(c.player.domainTurns).toBe(3);
    const r = playCard(c, 901);
    expect(dmgTo(r.events, 1)).toBe(9); // 6 * 1.5, through block
    const end = endTurn(r.state);
    expect(end.events.some((e) => e.kind === "damage" && e.source === "Domena")).toBe(true);
  });

  it("fighters without a domain get their ultimate", () => {
    const c = withHand(make("1", "7"), ["skupienie"]);
    c.player.ce = 95;
    expect(playCard(c, 900).state.player.hand.some((h) => h.id === "ult-1")).toBe(true);
  });

  it("an enemy domain hits through block", () => {
    const c = withHand(make("1", "2"), ["zaslona"]);
    c.enemy.intent = { ...c.enemy.intent, kind: "domain", label: "Domena", damage: 15, hits: 1, pierce: true, apply: [] };
    const r = endTurn(playCard(c, 900).state);
    expect(r.events.some((e) => e.kind === "domainOpen" && e.side === 1)).toBe(true);
    expect(dmgTo(r.events, 0)).toBeGreaterThan(0);
    expect(r.state.enemy.domainUsed).toBe(true);
  });
});

describe("full fights (property)", () => {
  it("bot and random fights always end with a winner and replay exactly", () => {
    for (let seed = 1; seed <= 120; seed++) {
      const pid = String((seed % 18) + 1);
      const eid = String(((seed * 7) % 18) + 1);
      const rng = new Rng(seed * 13);
      const start = make(pid, eid, starterDeck(pid), seed);
      let c = start;
      const log: Action[] = [];
      let guard = 0;
      while (c.winner === null) {
        const a = botAction(c, seed % 3 === 0 ? "random" : "smart", rng);
        log.push(a);
        c = applyAction(c, a).state;
        if (++guard > 600) throw new Error("fight did not terminate");
      }
      expect([0, 1]).toContain(c.winner);
      expect(replay(start, log)).toEqual(c);
    }
  });
});
