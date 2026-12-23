import { DEFAULT_MODS } from "./engine";
import { isFighterId, STARTER_IDS } from "./roster";
import { FLOORS, isBoonId, type RunState } from "./tower";
import type { Mods, MoveId } from "./types";

const MOVES: ReadonlySet<unknown> = new Set<MoveId>(["strike", "technique", "guard", "focus", "domain", "ultimate", "stunned"]);

export const SAVE_KEY = "cbc.save.v1";

export interface Settings {
  sound: boolean;
  haptics: boolean;
}

export interface SaveData {
  version: 1;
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
  version: 1, unlocked: [...STARTER_IDS], bestFloor: 0, runs: 0, wins: 0, losses: 0, blackFlashes: 0,
  settings: { sound: true, haptics: true }, activeRun: null,
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const count = (v: unknown, max = 1e9) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0;
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

function sanitizeMods(v: unknown): Mods {
  const m = isObj(v) ? v : {};
  const out = { ...DEFAULT_MODS };
  (Object.keys(DEFAULT_MODS) as (keyof Mods)[]).forEach((k) => { out[k] = num(m[k], DEFAULT_MODS[k]); });
  return out;
}

function sanitizeRun(v: unknown): RunState | null {
  if (!isObj(v)) return null;
  if (!isFighterId(v.playerId) || !isFighterId(v.enemyId)) return null;
  const floor = count(v.floor, FLOORS);
  if (floor < 1) return null;
  const status = v.status;
  if (status !== "fighting" && status !== "choosingBoon") return null;
  const boons = Array.isArray(v.boons) ? v.boons.filter(isBoonId) : [];
  const offer = Array.isArray(v.boonOffer) ? v.boonOffer.filter(isBoonId) : null;
  if (status === "choosingBoon" && (!offer || offer.length === 0)) return null;
  const hp = count(v.hp, 1000);
  if (hp < 1) return null;
  return {
    seed: num(v.seed, 1) | 0,
    playerId: v.playerId,
    floor,
    hp,
    mods: sanitizeMods(v.mods),
    boons,
    enemyId: v.enemyId,
    defeated: Array.isArray(v.defeated) ? v.defeated.filter(isFighterId) : [],
    status,
    boonOffer: status === "choosingBoon" ? offer : null,
    battleLog: status === "fighting" && Array.isArray(v.battleLog)
      ? v.battleLog
        .filter((e): e is [MoveId, boolean] => Array.isArray(e) && MOVES.has(e[0]) && typeof e[1] === "boolean")
        .slice(0, 40)
        .map(([m, b]) => [m, b] as [MoveId, boolean])
      : [],
  };
}

export function sanitizeSave(raw: unknown): SaveData {
  const d = defaultSave();
  if (!isObj(raw) || raw.version !== 1) return d;
  const unlocked = Array.from(new Set([...STARTER_IDS, ...(Array.isArray(raw.unlocked) ? raw.unlocked.filter(isFighterId) : [])]));
  const settings = isObj(raw.settings) ? raw.settings : {};
  return {
    version: 1,
    unlocked,
    bestFloor: count(raw.bestFloor, FLOORS),
    runs: count(raw.runs),
    wins: count(raw.wins),
    losses: count(raw.losses),
    blackFlashes: count(raw.blackFlashes),
    settings: { sound: bool(settings.sound, d.settings.sound), haptics: bool(settings.haptics, d.settings.haptics) },
    activeRun: sanitizeRun(raw.activeRun),
  };
}

const defaultStorage = (): StorageLike | undefined => {
  try {
    return typeof localStorage === "undefined" ? undefined : localStorage;
  } catch {
    return undefined;
  }
};

export function loadSave(storage: StorageLike | undefined = defaultStorage()): SaveData {
  if (!storage) return defaultSave();
  try {
    const raw = storage.getItem(SAVE_KEY);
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
