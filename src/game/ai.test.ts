import { describe, expect, it } from "vitest";
import { chooseIntent, planEnemy } from "./ai";
import { createBattle, legalMoves, resolveTurn } from "./engine";
import { Rng } from "./rng";
import type { BattleState, MoveId } from "./types";

const battle = (p = "1", e = "2", seed = 7): BattleState => createBattle({ playerId: p, enemyId: e, seed });

describe("chooseIntent", () => {
  it("always returns a legal move", () => {
    for (let seed = 1; seed < 200; seed++) {
      const s = battle("1", String((seed % 18) + 1), seed);
      s.fighters[1].ce = seed % 101;
      const m = chooseIntent(s, 1, (seed % 10) / 10).move;
      expect(legalMoves(s, 1)).toContain(m);
    }
  });

  it("is forced to stunned when stunned", () => {
    const s = battle();
    s.fighters[1].stunned = true;
    expect(chooseIntent(s, 1, 1).move).toBe("stunned");
  });

  it("opens a domain when affordable at max difficulty", () => {
    const s = battle("1", "2");
    s.fighters[1].ce = 100;
    expect(chooseIntent(s, 1, 1).move).toBe("domain");
  });

  it("goes for the kill when a strike is lethal", () => {
    const s = battle();
    s.fighters[0].hp = 3;
    expect(chooseIntent(s, 1, 1).move).toBe("strike");
  });

  it("does not waste a guard against an active enemy domain", () => {
    const s = battle("2", "1");
    s.fighters[0].domainTurns = 2;
    s.fighters[1].ce = 0;
    expect(chooseIntent(s, 1, 1).move).not.toBe("guard");
  });

  it("planEnemy is deterministic and advances the seed", () => {
    const a = planEnemy(battle(), 0.5);
    const b = planEnemy(battle(), 0.5);
    expect(a).toEqual(b);
    expect(a.intent).not.toBeNull();
    expect(a.seed).not.toBe(battle().seed);
  });
});

describe("full battles (property)", () => {
  it("every AI-vs-random battle ends with a winner and never throws", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const r = new Rng(seed * 31);
      let s = battle(String((seed % 18) + 1), String(((seed * 7) % 18) + 1), seed);
      let guard = 0;
      while (s.winner === null) {
        s = planEnemy(s, 0.6);
        const moves = legalMoves(s, 0);
        const m: MoveId = r.pick(moves);
        s = resolveTurn(s, m, { blackFlash: r.chance(0.3) }).state;
        if (++guard > 40) throw new Error("battle did not terminate");
      }
      expect([0, 1]).toContain(s.winner);
      expect(s.turn).toBeGreaterThan(1);
    }
  });
});
