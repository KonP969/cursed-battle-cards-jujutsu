import { create } from "zustand";
import { planEnemy } from "../game/ai";
import { createBattle, resolveTurn } from "../game/engine";
import { randomSeed } from "../game/rng";
import { defaultSave, loadSave, unlock, writeSave, type SaveData } from "../game/save";
import { chooseBoon, createRun, floorDifficulty, recordLoss, recordWin, resumeBattle, type RunState } from "../game/tower";
import type { BattleState, BattleStats, MoveId, Side, TurnEvent } from "../game/types";
import { setSoundEnabled } from "../fx/audio";
import { setHapticsEnabled } from "../fx/haptics";

export type Screen = "title" | "select" | "tower" | "battle" | "boon" | "result" | "collection";
export type Mode = "tower" | "duel";

export const DUEL_DIFFICULTY = 0.6;

export interface Pending {
  prev: BattleState;
  next: BattleState;
  events: TurnEvent[];
  playerMove: MoveId;
}

export interface Outcome {
  mode: Mode;
  winner: Side;
  stats: BattleStats;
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
  battle: BattleState | null;
  difficulty: number;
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
  commitMove: (move: MoveId, blackFlash: boolean) => void;
  finishPlayback: () => void;
  pickBoon: (id: string) => void;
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
  battle: null,
  difficulty: DUEL_DIFFICULTY,
  pending: null,
  outcome: null,

  init: () => {
    const save = loadSave();
    setSoundEnabled(save.settings.sound);
    setHapticsEnabled(save.settings.haptics);
    set({ save, run: save.activeRun });
  },

  go: (screen) => set({ screen }),

  openTower: () => {
    const { run } = get();
    if (run && run.status === "choosingBoon") return set({ mode: "tower", screen: "boon" });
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
    const difficulty = floorDifficulty(run.floor);
    const battle = resumeBattle(run);
    set({ battle, difficulty, pending: null, outcome: null, mode: "tower", screen: "battle" });
    // reloaded after the deciding move: settle the fight right away
    if (battle.winner !== null) {
      set({ pending: { prev: battle, next: battle, events: [], playerMove: "guard" } });
      get().finishPlayback();
    }
  },

  abandonRun: () => {
    const { save, battle } = get();
    const bf = battle?.stats.blackFlashes[0] ?? 0;
    set({ run: null, battle: null, pending: null, save: persist({ ...save, activeRun: null, losses: save.losses + 1, blackFlashes: save.blackFlashes + bf }), screen: "title" });
  },

  rematch: () => {
    const { duelPlayer, duelEnemy } = get();
    if (!duelPlayer || !duelEnemy) return;
    const battle = createBattle({ playerId: duelPlayer, enemyId: duelEnemy, seed: randomSeed() });
    set({
      mode: "duel", battle: planEnemy(battle, DUEL_DIFFICULTY), difficulty: DUEL_DIFFICULTY,
      pending: null, outcome: null, screen: "battle",
    });
  },

  commitMove: (move, blackFlash) => {
    const { battle, pending, mode, run, save } = get();
    if (!battle || pending || battle.winner !== null) return;
    const { state, events } = resolveTurn(battle, move, { blackFlash });
    if (mode === "tower" && run) {
      // persist the move before playback, so a reload mid-animation cannot undo it
      const next = { ...run, battleLog: [...run.battleLog, [move, blackFlash] as [MoveId, boolean]] };
      set({ run: next, save: persist({ ...save, activeRun: next }) });
    }
    set({ pending: { prev: battle, next: state, events, playerMove: move } });
  },

  finishPlayback: () => {
    const { pending, difficulty, mode, run, save } = get();
    if (!pending) return;
    const next = pending.next;
    if (next.winner === null) {
      set({ battle: planEnemy(next, difficulty), pending: null });
      return;
    }
    const player = next.fighters[0];
    const enemy = next.fighters[1];
    const base: Outcome = {
      mode, winner: next.winner, stats: next.stats, turns: next.turn - 1,
      playerId: player.def.id, enemyId: enemy.def.id, newlyUnlocked: [],
    };
    let s: SaveData = {
      ...save,
      wins: save.wins + (next.winner === 0 ? 1 : 0),
      losses: save.losses + (next.winner === 1 ? 1 : 0),
      blackFlashes: save.blackFlashes + next.stats.blackFlashes[0],
    };

    if (mode === "tower" && run) {
      if (next.winner === 0) {
        const after = recordWin(run, player.hp);
        const newlyUnlocked = save.unlocked.includes(run.enemyId) ? [] : [run.enemyId];
        s = unlock({ ...s, bestFloor: Math.max(s.bestFloor, run.floor), activeRun: after.status === "won" ? null : after }, [run.enemyId]);
        set({
          run: after.status === "won" ? null : after, battle: next, pending: null, save: persist(s), screen: "result",
          outcome: { ...base, floor: run.floor, runStatus: after.status, newlyUnlocked },
        });
      } else {
        const after = recordLoss(run);
        s = { ...s, activeRun: null };
        set({
          run: null, battle: next, pending: null, save: persist(s), screen: "result",
          outcome: { ...base, floor: run.floor, runStatus: after.status },
        });
      }
      return;
    }
    set({ battle: next, pending: null, save: persist(s), screen: "result", outcome: base });
  },

  pickBoon: (id) => {
    const { run, save } = get();
    if (!run || run.status !== "choosingBoon") return;
    const next = chooseBoon(run, id);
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
