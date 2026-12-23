import { describe, expect, it } from "vitest";
import { planEnemy } from "./ai";
import { legalMoves, resolveTurn } from "./engine";
import { BOONS, battleForFloor, floorDifficulty, resumeBattle, boonChoices, chooseBoon, createRun, enemyForFloor, FLOORS, playerMaxHp, recordLoss, recordWin } from "./tower";
import { getFighter } from "./roster";

describe("tower", () => {
  it("creates a run on floor 1 against a low-tier enemy who is not the player", () => {
    const run = createRun("1", 99);
    expect(run.floor).toBe(1);
    expect(run.status).toBe("fighting");
    expect(run.enemyId).not.toBe("1");
    expect(getFighter(run.enemyId).tier).toBe("low");
    expect(run.hp).toBe(playerMaxHp(run));
  });

  it("uses bosses on floors 5 and 10", () => {
    expect(["12", "13"]).toContain(enemyForFloor("1", 5, 3, []));
    expect(enemyForFloor("1", 10, 3, [])).toBe("5");
    expect(enemyForFloor("5", 10, 3, [])).toBe("4");
  });

  it("does not repeat enemies within a run when the pool allows", () => {
    const seen = new Set<string>();
    const used: string[] = [];
    for (let f = 1; f <= FLOORS; f++) {
      const id = enemyForFloor("6", f, 1234, used);
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      used.push(id);
    }
  });

  it("scales the enemy with the floor", () => {
    const run = createRun("1", 5);
    const s1 = battleForFloor(run);
    const s9 = battleForFloor({ ...run, floor: 9, enemyId: s1.fighters[1].def.id });
    expect(s9.fighters[1].power).toBeGreaterThan(s1.fighters[1].power);
  });

  it("a win heals 65%, records the defeat and offers 3 distinct boons", () => {
    const run = createRun("1", 5);
    const after = recordWin({ ...run, hp: 40 }, 40);
    const max = playerMaxHp(run);
    expect(after.hp).toBe(Math.min(max, 40 + Math.round(max * 0.65)));
    expect(after.defeated).toContain(run.enemyId);
    expect(after.status).toBe("choosingBoon");
    expect(new Set(after.boonOffer).size).toBe(3);
  });

  it("a win before a boss floor heals fully", () => {
    const run = { ...createRun("1", 5), floor: 4, hp: 10 };
    expect(recordWin(run, 10).hp).toBe(playerMaxHp(run));
  });

  it("choosing a boon applies it and advances the floor", () => {
    const run = recordWin(createRun("1", 5), 100);
    const pick = run.boonOffer![0];
    const next = chooseBoon(run, pick);
    expect(next.floor).toBe(2);
    expect(next.status).toBe("fighting");
    expect(next.boons).toContain(pick);
    expect(next.boonOffer).toBeNull();
  });

  it("rejects a boon that was not offered", () => {
    const run = recordWin(createRun("1", 5), 100);
    const notOffered = BOONS.find((b) => !run.boonOffer!.includes(b.id))!.id;
    expect(() => chooseBoon(run, notOffered)).toThrow();
  });

  it("winning floor 10 wins the run; losing ends it", () => {
    const run = { ...createRun("1", 5), floor: FLOORS };
    expect(recordWin(run, 50).status).toBe("won");
    expect(recordLoss(run).status).toBe("lost");
  });

  it("does not offer a non-stackable boon twice", () => {
    let run = createRun("1", 11);
    for (let i = 0; i < 8; i++) {
      run = recordWin(run, 100);
      for (const id of run.boonOffer!) {
        const b = BOONS.find((x) => x.id === id)!;
        if (!b.stackable) expect(run.boons).not.toContain(id);
      }
      run = chooseBoon(run, run.boonOffer![0]);
    }
    expect(boonChoices(run).length).toBe(3);
  });

  it("resumeBattle replays the saved log to the exact live state", () => {
    const run = createRun("2", 77);
    const d = floorDifficulty(run.floor);
    let live = planEnemy(battleForFloor(run), d);
    const log: [import("./types").MoveId, boolean][] = [];
    for (let i = 0; i < 4 && live.winner === null; i++) {
      const m = legalMoves(live, 0).includes("technique") ? "technique" : "focus";
      log.push([m, false]);
      live = resolveTurn(live, m).state;
      if (live.winner === null) live = planEnemy(live, d);
    }
    expect(resumeBattle({ ...run, battleLog: log })).toEqual(live);
  });

  it("resumeBattle stops at an illegal logged move instead of throwing", () => {
    const run = { ...createRun("2", 77), battleLog: [["domain", false]] as [import("./types").MoveId, boolean][] };
    expect(resumeBattle(run).turn).toBe(1);
  });
});
