import { ARTIFACTS } from "./artifacts";
import { rewardPool, starterDeck } from "./cards";
import { createCombat, playerMaxHp, replay } from "./combat";
import { Rng } from "./rng";
import { getFighter, ROSTER } from "./roster";
import type { Action, Combat, Tier } from "./types";

export const FLOORS = 10;
export const WIN_HEAL = 0.25;

export type RunStatus = "fighting" | "reward" | "won" | "lost";

export interface RewardOffer {
  cards: string[];
  /** Artifact choice after elite and boss floors. */
  artifacts: string[] | null;
  /** Card step resolved (picked, removed or skipped). */
  cardDone: boolean;
}

export interface RunState {
  seed: number;
  playerId: string;
  floor: number;
  hp: number;
  deck: string[];
  artifacts: string[];
  enemyId: string;
  defeated: string[];
  status: RunStatus;
  reward: RewardOffer | null;
  /** Actions of the floor in progress. The engine is deterministic, so a reload replays them exactly. */
  battleLog: Action[];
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

export const enemyScale = (floor: number) => 0.9 + 0.035 * (floor - 1);
export const isBossFloor = (floor: number) => floor === 5 || floor === FLOORS;
export const isEliteFloor = (floor: number) => floor === 3 || floor === 7;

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

export const runMaxHp = (run: Pick<RunState, "playerId" | "artifacts">) => playerMaxHp(run.playerId, run.artifacts);

export function createRun(playerId: string, seed: number): RunState {
  getFighter(playerId);
  const run: RunState = {
    seed, playerId, floor: 1, hp: 0, deck: starterDeck(playerId), artifacts: [],
    enemyId: enemyForFloor(playerId, 1, seed, []), defeated: [], status: "fighting", reward: null, battleLog: [],
  };
  run.hp = runMaxHp(run);
  return run;
}

export function combatForFloor(run: RunState): Combat {
  return createCombat({
    playerId: run.playerId,
    enemyId: run.enemyId,
    seed: (run.seed + run.floor * 7919) | 0,
    deck: run.deck,
    artifacts: run.artifacts,
    playerHp: run.hp,
    enemyScale: enemyScale(run.floor),
    boss: isBossFloor(run.floor),
  });
}

/** Rebuilds the floor's combat from the saved action log, so a refresh cannot undo or reroll a fight. */
export const resumeCombat = (run: RunState): Combat => replay(combatForFloor(run), run.battleLog);

export function cardChoices(run: RunState): string[] {
  const rng = new Rng((run.seed ^ (run.floor * 0x85ebca6b)) | 0);
  const out: string[] = [];
  for (const id of rng.shuffle(rewardPool(run.playerId))) {
    if (!out.includes(id)) out.push(id);
    if (out.length === 3) break;
  }
  return out;
}

export function artifactChoices(run: RunState): string[] {
  const rng = new Rng((run.seed ^ (run.floor * 0x27d4eb2d)) | 0);
  return rng.shuffle(ARTIFACTS.filter((a) => !run.artifacts.includes(a.id)).map((a) => a.id)).slice(0, 3);
}

export function recordWin(run: RunState, hpLeft: number): RunState {
  const max = runMaxHp(run);
  const defeated = run.defeated.includes(run.enemyId) ? run.defeated : [...run.defeated, run.enemyId];
  let hp = Math.max(1, hpLeft) + Math.round(max * WIN_HEAL) + (run.artifacts.includes("umowa") ? 12 : 0);
  if (isBossFloor(run.floor + 1)) hp = max; // rest before a boss
  hp = Math.min(max, hp);
  if (run.floor >= FLOORS) return { ...run, hp, defeated, status: "won", reward: null, battleLog: [] };
  const next: RunState = { ...run, hp, defeated, status: "reward", battleLog: [] };
  const withArtifacts = isEliteFloor(run.floor) || isBossFloor(run.floor);
  next.reward = { cards: cardChoices(next), artifacts: withArtifacts ? artifactChoices(next) : null, cardDone: false };
  return next;
}

export type CardPick = { kind: "take"; id: string } | { kind: "remove"; index: number } | { kind: "skip" };

export function resolveCardReward(run: RunState, pick: CardPick): RunState {
  if (run.status !== "reward" || !run.reward || run.reward.cardDone) throw new Error("No card reward pending");
  let deck = run.deck;
  if (pick.kind === "take") {
    if (!run.reward.cards.includes(pick.id)) throw new Error(`Card not offered: ${pick.id}`);
    deck = [...deck, pick.id];
  } else if (pick.kind === "remove") {
    if (pick.index < 0 || pick.index >= deck.length || deck.length <= 6) throw new Error("Cannot remove that card");
    deck = deck.filter((_, i) => i !== pick.index);
  }
  const next = { ...run, deck, reward: { ...run.reward, cardDone: true } };
  return next.reward.artifacts ? next : advance(next);
}

export function resolveArtifactReward(run: RunState, id: string | null): RunState {
  if (run.status !== "reward" || !run.reward?.cardDone || !run.reward.artifacts) throw new Error("No artifact reward pending");
  if (id !== null && !run.reward.artifacts.includes(id)) throw new Error(`Artifact not offered: ${id}`);
  const artifacts = id ? [...run.artifacts, id] : run.artifacts;
  const bonus = id === "amulet" ? 15 : 0;
  return advance({ ...run, artifacts, hp: run.hp + bonus });
}

function advance(run: RunState): RunState {
  const floor = run.floor + 1;
  return {
    ...run, floor, hp: Math.min(runMaxHp(run), run.hp), status: "fighting", reward: null, battleLog: [],
    enemyId: enemyForFloor(run.playerId, floor, run.seed, run.defeated),
  };
}

export const recordLoss = (run: RunState): RunState => ({ ...run, status: "lost", reward: null, battleLog: [] });
