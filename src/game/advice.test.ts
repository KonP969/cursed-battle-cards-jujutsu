import { describe, expect, it } from "vitest";
import { createBattle, legalMoves } from "./engine";
import { recommendMove } from "./advice";
import type { BattleState, MoveId } from "./types";

const at = (intent: MoveId, ce = 30, player = "1", enemy = "2"): BattleState => {
  const s = createBattle({ playerId: player, enemyId: enemy, seed: 3 });
  s.fighters[0].ce = ce;
  s.intent = intent;
  return s;
};

describe("recommendMove", () => {
  it("guards against a technique and a strike", () => {
    expect(recommendMove(at("technique"))).toBe("guard");
    expect(recommendMove(at("strike"))).toBe("guard");
  });

  it("punishes focus with damage", () => {
    expect(recommendMove(at("focus", 30))).toBe("strike");
    expect(recommendMove(at("focus", 50))).toBe("technique");
  });

  it("focuses while the rival guards", () => {
    expect(recommendMove(at("guard", 30))).toBe("focus");
  });

  it("uses the signature move when it is ready and the rival is not about to riposte", () => {
    expect(recommendMove(at("guard", 100, "2", "1"))).toBe("domain");
    expect(recommendMove(at("focus", 90, "1", "2"))).toBe("ultimate");
  });

  it("answers an enemy domain with your own", () => {
    expect(recommendMove(at("domain", 100, "2", "4"))).toBe("domain");
  });

  it("always returns a legal move", () => {
    const intents: MoveId[] = ["strike", "technique", "guard", "focus", "domain", "ultimate", "stunned"];
    for (const i of intents) for (const ce of [0, 35, 80, 100]) for (const p of ["1", "2", "9"]) {
      const s = at(i, ce, p, "4");
      expect(legalMoves(s, 0)).toContain(recommendMove(s));
    }
  });

  it("returns stunned when the player is stunned", () => {
    const s = at("strike");
    s.fighters[0].stunned = true;
    expect(recommendMove(s)).toBe("stunned");
  });
});
