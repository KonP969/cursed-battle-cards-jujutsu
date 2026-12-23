import { planEnemy } from "./ai";
import { createBattle, DEFAULT_MODS, legalMoves, resolveTurn } from "./engine";
import { Rng } from "./rng";
import { getFighter, ROSTER } from "./roster";
import type { BattleState, Mods, MoveId, Tier } from "./types";

export const FLOORS = 10;
export const WIN_HEAL = 0.65;

export interface Boon {
  id: string;
  name: string;
  desc: string;
  stackable: boolean;
  mods?: (m: Mods) => Mods;
  /** Instant heal as a fraction of max HP. */
  heal?: number;
}

export const BOONS: readonly Boon[] = [
  { id: "iron-body", name: "Żelazne Ciało", desc: "+15 maks. HP (i leczy 15).", stackable: true, mods: (m) => ({ ...m, maxHpBonus: m.maxHpBonus + 15 }), heal: 0 },
  { id: "heavy-fist", name: "Ciężka Pięść", desc: "Ciosy zadają +20% obrażeń.", stackable: false, mods: (m) => ({ ...m, strikeMult: m.strikeMult * 1.2 }) },
  { id: "refined", name: "Szlifowana Technika", desc: "Technika zadaje +20% obrażeń.", stackable: false, mods: (m) => ({ ...m, techMult: m.techMult * 1.2 }) },
  { id: "flow", name: "Oszczędny Przepływ", desc: "Technika kosztuje 10 energii mniej.", stackable: false, mods: (m) => ({ ...m, techCostDelta: m.techCostDelta - 10 }) },
  { id: "reservoir", name: "Rezerwuar", desc: "Zaczynasz walkę z +25 energii.", stackable: false, mods: (m) => ({ ...m, startCe: m.startCe + 25 }) },
  { id: "regen", name: "Krążenie Energii", desc: "+5 energii co turę.", stackable: false, mods: (m) => ({ ...m, ceRegen: m.ceRegen + 5 }) },
  { id: "counter", name: "Postawa Riposty", desc: "Riposta z bloku zadaje x1.8.", stackable: false, mods: (m) => ({ ...m, riposteMult: m.riposteMult * 1.8 }) },
  { id: "bf-sense", name: "Zmysł Czarnego Błysku", desc: "Szersze okno Black Flash.", stackable: false, mods: (m) => ({ ...m, bfWindow: m.bfWindow + 70 }) },
  { id: "devour", name: "Pożeracz Klątw", desc: "Ciosy leczą 25% zadanych obrażeń.", stackable: false, mods: (m) => ({ ...m, lifesteal: m.lifesteal + 0.25 }) },
  { id: "rct", name: "Odwrócona Technika", desc: "Poniżej 35% HP leczysz 8 co turę.", stackable: false, mods: (m) => ({ ...m, rct: m.rct + 8 }) },
  { id: "second-wind", name: "Drugi Oddech", desc: "Natychmiast leczy 50% HP.", stackable: true, heal: 0.5 },
];

const boonById = new Map(BOONS.map((b) => [b.id, b]));
export const isBoonId = (id: unknown): id is string => typeof id === "string" && boonById.has(id);

export type RunStatus = "fighting" | "choosingBoon" | "won" | "lost";

export interface RunState {
  seed: number;
  playerId: string;
  floor: number;
  hp: number;
  mods: Mods;
  boons: string[];
  enemyId: string;
  defeated: string[];
  status: RunStatus;
  boonOffer: string[] | null;
  /** Player moves of the floor in progress. The engine is deterministic, so a reload replays them exactly. */
  battleLog: [MoveId, boolean][];
}

const BOSS_MID = ["13", "12"];
const FINAL_BOSS = "5";
const FINAL_BOSS_ALT = "4";

function floorTiers(floor: number): Tier[] {
  if (floor <= 2) return ["low"];
  if (floor <= 4) return ["low", "mid"];
  if (floor <= 7) return ["mid"];
  return ["high"];
}

// The final boss is strong on base stats alone; scaling it as well made floor 10 a wall (~2-14% for a good player).
export const enemyScale = (floor: number) => (floor >= FLOORS ? 1 : 0.94 + 0.02 * (floor - 1));
export const floorDifficulty = (floor: number) => 0.3 + (0.5 * (floor - 1)) / (FLOORS - 1);
export const isBossFloor = (floor: number) => floor === 5 || floor === FLOORS;

export function enemyForFloor(playerId: string, floor: number, seed: number, used: readonly string[]): string {
  if (floor >= FLOORS) return playerId === FINAL_BOSS ? FINAL_BOSS_ALT : FINAL_BOSS;
  const rng = new Rng((seed ^ (floor * 0x9e3779b1)) | 0);
  const reserved = new Set([playerId, FINAL_BOSS, FINAL_BOSS_ALT]);
  if (floor === 5) {
    const pool = BOSS_MID.filter((id) => id !== playerId && !used.includes(id));
    return rng.pick(pool.length ? pool : BOSS_MID.filter((id) => id !== playerId));
  }
  const tiers = floorTiers(floor);
  const all = ROSTER.filter((f) => tiers.includes(f.tier) && !reserved.has(f.id) && !BOSS_MID.includes(f.id));
  const fresh = all.filter((f) => !used.includes(f.id));
  const pool = fresh.length ? fresh : all.length ? all : ROSTER.filter((f) => !reserved.has(f.id));
  return rng.pick(pool).id;
}

export const playerMaxHp = (run: Pick<RunState, "playerId" | "mods">) =>
  100 + Math.round(getFighter(run.playerId).defense / 2) + run.mods.maxHpBonus;

export function createRun(playerId: string, seed: number): RunState {
  getFighter(playerId);
  const mods = { ...DEFAULT_MODS };
  const run: RunState = {
    seed, playerId, floor: 1, hp: 0, mods, boons: [], enemyId: enemyForFloor(playerId, 1, seed, []),
    defeated: [], status: "fighting", boonOffer: null, battleLog: [],
  };
  run.hp = playerMaxHp(run);
  return run;
}

export function battleForFloor(run: RunState): BattleState {
  return createBattle({
    playerId: run.playerId,
    enemyId: run.enemyId,
    seed: (run.seed + run.floor * 7919) | 0,
    playerMods: run.mods,
    playerHp: run.hp,
    enemyScale: enemyScale(run.floor),
  });
}

export function boonChoices(run: RunState): string[] {
  const rng = new Rng((run.seed ^ (run.floor * 0x85ebca6b)) | 0);
  const pool = BOONS.filter((b) => b.stackable || !run.boons.includes(b.id)).map((b) => b.id);
  return rng.shuffle(pool).slice(0, 3);
}

export function recordWin(run: RunState, hpLeft: number): RunState {
  const max = playerMaxHp(run);
  // rest before a boss floor is a full heal
  const healed = isBossFloor(run.floor + 1) ? max : Math.max(1, hpLeft) + Math.round(max * WIN_HEAL);
  const hp = Math.min(max, healed);
  const defeated = run.defeated.includes(run.enemyId) ? run.defeated : [...run.defeated, run.enemyId];
  if (run.floor >= FLOORS) return { ...run, hp, defeated, status: "won", boonOffer: null, battleLog: [] };
  const next = { ...run, hp, defeated, status: "choosingBoon" as const, battleLog: [] };
  return { ...next, boonOffer: boonChoices(next) };
}

export function chooseBoon(run: RunState, boonId: string): RunState {
  if (run.status !== "choosingBoon" || !run.boonOffer?.includes(boonId)) throw new Error(`Boon not offered: ${boonId}`);
  const boon = boonById.get(boonId)!;
  const mods = boon.mods ? boon.mods(run.mods) : run.mods;
  const withMods = { ...run, mods };
  const max = playerMaxHp(withMods);
  let hp = run.hp + (mods.maxHpBonus - run.mods.maxHpBonus);
  if (boon.heal) hp += Math.round(max * boon.heal);
  const floor = run.floor + 1;
  return {
    ...withMods,
    hp: Math.min(max, hp),
    boons: [...run.boons, boonId],
    floor,
    enemyId: enemyForFloor(run.playerId, floor, run.seed, run.defeated),
    status: "fighting",
    boonOffer: null,
    battleLog: [],
  };
}

export const recordLoss = (run: RunState): RunState => ({ ...run, status: "lost", boonOffer: null, battleLog: [] });

/**
 * Rebuilds the floor's battle by replaying the saved move log. A refresh can neither reset a losing
 * fight nor reroll it. Invalid logs (tampered or from an older build) are cut at the first bad move.
 */
export function resumeBattle(run: RunState): BattleState {
  const difficulty = floorDifficulty(run.floor);
  let s = planEnemy(battleForFloor(run), difficulty);
  for (const [move, bf] of run.battleLog) {
    if (s.winner !== null || !legalMoves(s, 0).includes(move)) break;
    s = resolveTurn(s, move, { blackFlash: bf }).state;
    if (s.winner === null) s = planEnemy(s, difficulty);
  }
  return s;
}
