import { create } from "zustand";
import { starterDeck } from "../game/cards";
import { applyAction, createCombat } from "../game/combat";
import { randomSeed } from "../game/rng";
import { defaultSave, loadSave, unlock, writeSave, type SaveData } from "../game/save";
import {
  createRun, recordWin, resolveArtifactReward, resolveCardReward, resumeCombat, type CardPick, type RunState,
} from "../game/tower";
import type { Action, Combat, CombatEvent, CombatStats, Side } from "../game/types";
import { setSoundEnabled } from "../fx/audio";
import { setHapticsEnabled } from "../fx/haptics";

export type Screen = "title" | "select" | "tower" | "battle" | "reward" | "result" | "collection";
export type Mode = "tower" | "duel";

export interface Pending {
  prev: Combat;
  next: Combat;
  events: CombatEvent[];
  action: Action;
}

export interface Outcome {
  mode: Mode;
  winner: Side;
  stats: CombatStats;
  turns: number;
  playerId: string;
  enemyId: string;
  floor?: number;
  runStatus?: RunState["status"];
  newlyUnlocked: string[];
}

interface GameStore {
  save: SaveData;
  screen: Screen;
  mode: Mode;
  pickStep: "player" | "enemy";
  duelPlayer: string | null;
  duelEnemy: string | null;
  run: RunState | null;
  combat: Combat | null;
  pending: Pending | null;
  outcome: Outcome | null;

  init: () => void;
  go: (s: Screen) => void;
  openTower: () => void;
  openDuel: () => void;
  pickPlayer: (id: string) => void;
  pickEnemy: (id: string) => void;
  backFromSelect: () => void;
  enterFloor: () => void;
  abandonRun: () => void;
  act: (a: Action) => void;
  finishPlayback: () => void;
  pickCard: (p: CardPick) => void;
  pickArtifact: (id: string | null) => void;
  rematch: () => void;
  toggleSetting: (k: "sound" | "haptics") => void;
}

function persist(save: SaveData) {
  writeSave(save);
  return save;
}

export const useGame = create<GameStore>((set, get) => ({
  save: defaultSave(),
  screen: "title",
  mode: "tower",
  pickStep: "player",
  duelPlayer: null,
  duelEnemy: null,
  run: null,
  combat: null,
  pending: null,
  outcome: null,

  init: () => {
    const save = loadSave();
    setSoundEnabled(save.settings.sound);
    setHapticsEnabled(save.settings.haptics);
    writeSave(save); // migrates v1 saves to the v2 key
    set({ save, run: save.activeRun });
  },

  go: (screen) => set({ screen }),

  openTower: () => {
    const { run } = get();
    if (run && run.status === "reward") return set({ mode: "tower", screen: "reward" });
    if (run && run.status === "fighting") return set({ mode: "tower", screen: "tower" });
    set({ mode: "tower", pickStep: "player", screen: "select" });
  },

  openDuel: () => set({ mode: "duel", pickStep: "player", duelPlayer: null, duelEnemy: null, screen: "select" }),

  pickPlayer: (id) => {
    const { mode, save } = get();
    if (!save.unlocked.includes(id)) return;
    if (mode === "tower") {
      const run = createRun(id, randomSeed());
      set({ run, screen: "tower", save: persist({ ...save, runs: save.runs + 1, activeRun: run }) });
    } else {
      set({ duelPlayer: id, pickStep: "enemy" });
    }
  },

  pickEnemy: (id) => {
    set({ duelEnemy: id });
    get().rematch();
  },

  backFromSelect: () => {
    const { mode, pickStep } = get();
    if (mode === "duel" && pickStep === "enemy") return set({ pickStep: "player", duelPlayer: null });
    set({ screen: "title" });
  },

  enterFloor: () => {
    const { run } = get();
    if (!run || run.status !== "fighting") return;
    const combat = resumeCombat(run);
    set({ combat, pending: null, outcome: null, mode: "tower", screen: "battle" });
    if (combat.winner !== null) {
      // reloaded after the deciding action: settle the fight right away
      set({ pending: { prev: combat, next: combat, events: [], action: ["e"] } });
      get().finishPlayback();
    }
  },

  abandonRun: () => {
    const { save, combat } = get();
    const bf = combat?.stats.blackFlashes ?? 0;
    set({
      run: null, combat: null, pending: null, screen: "title",
      save: persist({ ...save, activeRun: null, losses: save.losses + 1, blackFlashes: save.blackFlashes + bf }),
    });
  },

  rematch: () => {
    const { duelPlayer, duelEnemy } = get();
    if (!duelPlayer || !duelEnemy) return;
    const combat = createCombat({ playerId: duelPlayer, enemyId: duelEnemy, seed: randomSeed(), deck: starterDeck(duelPlayer) });
    set({ mode: "duel", combat, pending: null, outcome: null, screen: "battle" });
  },

  act: (a) => {
    const { combat, pending, mode, run, save } = get();
    if (!combat || pending || combat.winner !== null) return;
    let result;
    try { result = applyAction(combat, a); } catch { return; }
    if (mode === "tower" && run) {
      // persist before playback, so a reload mid-animation cannot undo the action
      const next = { ...run, battleLog: [...run.battleLog, a] };
      set({ run: next, save: persist({ ...save, activeRun: next }) });
    }
    set({ pending: { prev: combat, next: result.state, events: result.events, action: a } });
  },

  finishPlayback: () => {
    const { pending, mode, run, save } = get();
    if (!pending) return;
    const next = pending.next;
    if (next.winner === null) {
      set({ combat: next, pending: null });
      return;
    }
    const base: Outcome = {
      mode, winner: next.winner, stats: next.stats, turns: next.turn,
      playerId: next.player.def.id, enemyId: next.enemy.def.id, newlyUnlocked: [],
    };
    let s: SaveData = {
      ...save,
      wins: save.wins + (next.winner === 0 ? 1 : 0),
      losses: save.losses + (next.winner === 1 ? 1 : 0),
      blackFlashes: save.blackFlashes + next.stats.blackFlashes,
    };
    if (mode === "tower" && run) {
      if (next.winner === 0) {
        const after = recordWin(run, next.player.hp);
        const newlyUnlocked = save.unlocked.includes(run.enemyId) ? [] : [run.enemyId];
        s = unlock({ ...s, bestFloor: Math.max(s.bestFloor, run.floor), activeRun: after.status === "won" ? null : after }, [run.enemyId]);
        set({
          run: after.status === "won" ? null : after, combat: next, pending: null, save: persist(s), screen: "result",
          outcome: { ...base, floor: run.floor, runStatus: after.status, newlyUnlocked },
        });
      } else {
        set({
          run: null, combat: next, pending: null, save: persist({ ...s, activeRun: null }), screen: "result",
          outcome: { ...base, floor: run.floor, runStatus: "lost" },
        });
      }
      return;
    }
    set({ combat: next, pending: null, save: persist(s), screen: "result", outcome: base });
  },

  pickCard: (p) => {
    const { run, save } = get();
    if (!run || run.status !== "reward") return;
    const next = resolveCardReward(run, p);
    set({ run: next, save: persist({ ...save, activeRun: next }), screen: next.status === "reward" ? "reward" : "tower" });
  },

  pickArtifact: (id) => {
    const { run, save } = get();
    if (!run || run.status !== "reward") return;
    const next = resolveArtifactReward(run, id);
    set({ run: next, save: persist({ ...save, activeRun: next }), screen: "tower" });
  },

  toggleSetting: (k) => {
    const { save } = get();
    const settings = { ...save.settings, [k]: !save.settings[k] };
    setSoundEnabled(settings.sound);
    setHapticsEnabled(settings.haptics);
    set({ save: persist({ ...save, settings }) });
  },
}));
