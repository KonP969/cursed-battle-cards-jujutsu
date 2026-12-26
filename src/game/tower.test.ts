import { describe, expect, it } from "vitest";
import { botAction } from "./bot";
import { applyAction } from "./combat";
import { Rng } from "./rng";
import { getFighter } from "./roster";
import {
  combatForFloor, createRun, enemyForFloor, FLOORS, recordLoss, recordWin, resolveArtifactReward, resolveCardReward, resumeCombat, runMaxHp,
} from "./tower";
import type { Action } from "./types";

describe("tower", () => {
  it("starts on floor 1 with the starter deck against a low-tier rival", () => {
    const run = createRun("1", 99);
    expect(run.floor).toBe(1);
    expect(run.deck.length).toBeGreaterThanOrEqual(11);
    expect(getFighter(run.enemyId).tier).toBe("low");
    expect(run.hp).toBe(runMaxHp(run));
  });

  it("uses bosses on floors 5 and 10", () => {
    expect(["12", "13"]).toContain(enemyForFloor("1", 5, 3, []));
    expect(enemyForFloor("1", 10, 3, [])).toBe("5");
    expect(enemyForFloor("5", 10, 3, [])).toBe("4");
  });

  it("a win offers 3 distinct cards; taking one adds it and advances", () => {
    const run = recordWin(createRun("3", 5), 50);
    expect(run.status).toBe("reward");
    expect(new Set(run.reward!.cards).size).toBe(3);
    expect(run.reward!.artifacts).toBeNull();
    const pick = run.reward!.cards[0];
    const next = resolveCardReward(run, { kind: "take", id: pick });
    expect(next.floor).toBe(2);
    expect(next.deck).toHaveLength(run.deck.length + 1);
    expect(next.status).toBe("fighting");
  });

  it("can remove a card instead, or skip", () => {
    const run = recordWin(createRun("3", 5), 50);
    expect(resolveCardReward(run, { kind: "remove", index: 0 }).deck).toHaveLength(run.deck.length - 1);
    expect(resolveCardReward(run, { kind: "skip" }).deck).toEqual(run.deck);
    expect(() => resolveCardReward(run, { kind: "take", id: "not-offered" })).toThrow();
  });

  it("elite floors add an artifact choice after the card", () => {
    const run = recordWin({ ...createRun("1", 5), floor: 3 }, 50);
    expect(run.reward!.artifacts).toHaveLength(3);
    const afterCard = resolveCardReward(run, { kind: "skip" });
    expect(afterCard.status).toBe("reward");
    const done = resolveArtifactReward(afterCard, afterCard.reward!.artifacts![0]);
    expect(done.artifacts).toHaveLength(1);
    expect(done.floor).toBe(4);
  });

  it("full heal before a boss floor; floor 10 wins the run; a loss ends it", () => {
    const r4 = { ...createRun("1", 5), floor: 4, hp: 5 };
    expect(recordWin(r4, 5).hp).toBe(runMaxHp(r4));
    expect(recordWin({ ...createRun("1", 5), floor: FLOORS }, 50).status).toBe("won");
    expect(recordLoss(createRun("1", 5)).status).toBe("lost");
  });

  it("resumeCombat replays the saved log to the exact live state", () => {
    const run = createRun("4", 77);
    let c = combatForFloor(run);
    const log: Action[] = [];
    const rng = new Rng(4);
    for (let i = 0; i < 12 && c.winner === null; i++) {
      const a = botAction(c, "smart", rng);
      log.push(a);
      c = applyAction(c, a).state;
    }
    expect(resumeCombat({ ...run, battleLog: log })).toEqual(c);
  });

  it("resumeCombat ignores an invalid log entry instead of throwing", () => {
    const run = { ...createRun("4", 77), battleLog: [["p", 9999, false]] as Action[] };
    expect(resumeCombat(run).turn).toBe(1);
  });
});
