import { isArtifactId } from "./artifacts";
import { isCardId } from "./cards";
import { isFighterId, STARTER_IDS } from "./roster";
import { FLOORS, type RunState } from "./tower";
import type { Action } from "./types";

export const SAVE_KEY = "cbc.save.v2";

export interface Settings {
  sound: boolean;
  haptics: boolean;
}

export interface SaveData {
  version: 2;
  unlocked: string[];
  bestFloor: number;
  runs: number;
  wins: number;
  losses: number;
  blackFlashes: number;
  settings: Settings;
  activeRun: RunState | null;
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const defaultSave = (): SaveData => ({
  version: 2, unlocked: [...STARTER_IDS], bestFloor: 0, runs: 0, wins: 0, losses: 0, blackFlashes: 0,
  settings: { sound: true, haptics: true }, activeRun: null,
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const count = (v: unknown, max = 1e9) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0;
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);

function sanitizeAction(a: unknown): Action | null {
  if (!Array.isArray(a)) return null;
  if (a.length === 1 && a[0] === "e") return ["e"];
  if (a.length === 3 && a[0] === "p" && Number.isInteger(a[1]) && (a[1] as number) > 0 && typeof a[2] === "boolean") return ["p", a[1] as number, a[2]];
  return null;
}

function sanitizeRun(v: unknown): RunState | null {
  if (!isObj(v)) return null;
  if (!isFighterId(v.playerId) || !isFighterId(v.enemyId)) return null;
  const floor = count(v.floor, FLOORS);
  if (floor < 1) return null;
  const status = v.status;
  if (status !== "fighting" && status !== "reward") return null;
  const deck = Array.isArray(v.deck) ? v.deck.filter(isCardId).slice(0, 60) : [];
  if (deck.length < 5) return null;
  const hp = count(v.hp, 1000);
  if (hp < 1) return null;
  let reward: RunState["reward"] = null;
  if (status === "reward") {
    const r = isObj(v.reward) ? v.reward : null;
    const cards = r && Array.isArray(r.cards) ? r.cards.filter(isCardId) : [];
    const artifacts = r && Array.isArray(r.artifacts) ? r.artifacts.filter(isArtifactId) : null;
    if (!r || cards.length === 0) return null;
    reward = { cards, artifacts: artifacts && artifacts.length ? artifacts : null, cardDone: bool(r.cardDone, false) };
    if (reward.cardDone && !reward.artifacts) return null;
  }
  const log = status === "fighting" && Array.isArray(v.battleLog)
    ? v.battleLog.slice(0, 400).map(sanitizeAction).filter((a): a is Action => a !== null)
    : [];
  return {
    seed: typeof v.seed === "number" && Number.isFinite(v.seed) ? v.seed | 0 : 1,
    playerId: v.playerId,
    floor,
    hp,
    deck,
    artifacts: Array.from(new Set(Array.isArray(v.artifacts) ? v.artifacts.filter(isArtifactId) : [])),
    enemyId: v.enemyId,
    defeated: Array.isArray(v.defeated) ? v.defeated.filter(isFighterId) : [],
    status,
    reward,
    battleLog: log,
  };
}

export function sanitizeSave(raw: unknown): SaveData {
  const d = defaultSave();
  if (!isObj(raw) || (raw.version !== 1 && raw.version !== 2)) return d;
  const unlocked = Array.from(new Set([...STARTER_IDS, ...(Array.isArray(raw.unlocked) ? raw.unlocked.filter(isFighterId) : [])]));
  const settings = isObj(raw.settings) ? raw.settings : {};
  return {
    version: 2,
    unlocked,
    bestFloor: count(raw.bestFloor, FLOORS),
    runs: count(raw.runs),
    wins: count(raw.wins),
    losses: count(raw.losses),
    blackFlashes: count(raw.blackFlashes),
    settings: { sound: bool(settings.sound, d.settings.sound), haptics: bool(settings.haptics, d.settings.haptics) },
    // v1 runs belong to the old duel system and cannot be resumed
    activeRun: raw.version === 2 ? sanitizeRun(raw.activeRun) : null,
  };
}

const defaultStorage = (): StorageLike | undefined => {
  try {
    return typeof localStorage === "undefined" ? undefined : localStorage;
  } catch {
    return undefined;
  }
};

const LEGACY_KEY = "cbc.save.v1";

export function loadSave(storage: StorageLike | undefined = defaultStorage()): SaveData {
  if (!storage) return defaultSave();
  try {
    const raw = storage.getItem(SAVE_KEY) ?? storage.getItem(LEGACY_KEY);
    return raw ? sanitizeSave(JSON.parse(raw)) : defaultSave();
  } catch {
    return defaultSave();
  }
}

export function writeSave(data: SaveData, storage: StorageLike | undefined = defaultStorage()): void {
  try {
    storage?.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // storage full or blocked (private mode): the game keeps running in memory
  }
}

export const unlock = (s: SaveData, ids: readonly string[]): SaveData => ({
  ...s,
  unlocked: Array.from(new Set([...s.unlocked, ...ids.filter(isFighterId)])),
});
