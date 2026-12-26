import { describe, expect, it } from "vitest";
import { defaultSave, loadSave, sanitizeSave, SAVE_KEY, unlock, writeSave } from "./save";
import { STARTER_IDS } from "./roster";
import { createRun, recordWin } from "./tower";

class MemStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
}

describe("save", () => {
  it("defaults include the starter roster", () => {
    expect(defaultSave().unlocked).toEqual([...STARTER_IDS]);
  });

  it("round-trips a fighting run and a reward run", () => {
    for (const run of [createRun("1", 9), recordWin({ ...createRun("2", 9), floor: 3 }, 40)]) {
      const st = new MemStorage();
      const s = { ...defaultSave(), bestFloor: 4, activeRun: { ...run, battleLog: run.status === "fighting" ? [["p", 3, true], ["e"]] as typeof run.battleLog : [] } };
      writeSave(s, st);
      expect(loadSave(st)).toEqual(s);
    }
  });

  it("survives corrupt JSON and missing storage", () => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, "{not json");
    expect(loadSave(st)).toEqual(defaultSave());
    expect(loadSave(undefined)).toEqual(defaultSave());
  });

  it("keeps v1 unlocks but drops the old-format run", () => {
    const s = sanitizeSave({ version: 1, unlocked: ["9"], bestFloor: 3, activeRun: { playerId: "1" } });
    expect(s.unlocked).toContain("9");
    expect(s.bestFloor).toBe(3);
    expect(s.activeRun).toBeNull();
  });

  it("drops unknown cards, artifacts and malformed log actions", () => {
    const run = { ...createRun("1", 9), deck: [...createRun("1", 9).deck, "fake"], artifacts: ["zwoj", "nope"], battleLog: [["p", 2, false], ["x"], ["p", -1, true], ["e"]] };
    const s = sanitizeSave({ ...defaultSave(), activeRun: run });
    expect(s.activeRun?.deck).not.toContain("fake");
    expect(s.activeRun?.artifacts).toEqual(["zwoj"]);
    expect(s.activeRun?.battleLog).toEqual([["p", 2, false], ["e"]]);
  });

  it("unlock adds ids once", () => {
    const s = unlock(unlock(defaultSave(), ["9"]), ["9", "2"]);
    expect(s.unlocked.filter((x) => x === "9")).toHaveLength(1);
  });
});
