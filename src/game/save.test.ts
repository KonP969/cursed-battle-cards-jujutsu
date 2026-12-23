import { describe, expect, it } from "vitest";
import { defaultSave, loadSave, sanitizeSave, SAVE_KEY, unlock, writeSave } from "./save";
import { STARTER_IDS } from "./roster";
import { createRun } from "./tower";

class MemStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
}

describe("save", () => {
  it("defaults include the starter roster", () => {
    expect(defaultSave().unlocked).toEqual([...STARTER_IDS]);
  });

  it("round-trips through storage", () => {
    const st = new MemStorage();
    const s = { ...defaultSave(), bestFloor: 4, wins: 3, activeRun: createRun("1", 9) };
    writeSave(s, st);
    expect(loadSave(st)).toEqual(s);
  });

  it("survives corrupt JSON and missing storage", () => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, "{not json");
    expect(loadSave(st)).toEqual(defaultSave());
    expect(loadSave(undefined)).toEqual(defaultSave());
  });

  it("drops unknown fighters, bad numbers and invalid runs", () => {
    const s = sanitizeSave({
      version: 1, unlocked: ["1", "999", 5], bestFloor: "x", wins: -3, losses: 2.7, runs: Infinity,
      blackFlashes: 4, settings: { sound: "yes" }, activeRun: { playerId: "nope", floor: 3 },
    });
    expect(s.unlocked).toEqual(expect.arrayContaining([...STARTER_IDS]));
    expect(s.unlocked).not.toContain("999");
    expect(s.bestFloor).toBe(0);
    expect(s.wins).toBe(0);
    expect(s.losses).toBe(2);
    expect(s.runs).toBe(0);
    expect(s.settings.sound).toBe(true);
    expect(s.activeRun).toBeNull();
  });

  it("keeps a valid battle log and drops malformed entries", () => {
    const run = { ...createRun("1", 9), battleLog: [["strike", true], ["nuke", false], ["guard", "x"], ["focus", false]] };
    const s = sanitizeSave({ ...defaultSave(), activeRun: run });
    expect(s.activeRun?.battleLog).toEqual([["strike", true], ["focus", false]]);
  });

  it("unlock adds ids once", () => {
    const s = unlock(unlock(defaultSave(), ["9"]), ["9", "2"]);
    expect(s.unlocked.filter((x) => x === "9")).toHaveLength(1);
  });
});
