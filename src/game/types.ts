export type Side = 0 | 1; // 0 = player, 1 = enemy

export type MoveId = "strike" | "technique" | "guard" | "focus" | "domain" | "ultimate" | "stunned";

export type StatusKind = "bleed" | "burn" | "weaken";
export type TechniqueEffect = StatusKind | "stun" | "pierce";

export type Tier = "low" | "mid" | "high";

export interface Kit {
  technique: string;
  effect: TechniqueEffect;
  /** Name of the Domain Expansion, or null when the fighter uses an ultimate instead. */
  domain: string | null;
  ultimate: string | null;
  blackFlash: boolean;
  kanji: string;
  /** Primary clan/energy colour, hex. */
  color: string;
}

export interface FighterDef {
  id: string;
  name: string;
  epithet: string;
  grade: string;
  tier: Tier;
  power: number;
  defense: number;
  speed: number;
  bio: string;
  /** Character art (AniList CDN). The talisman falls back to its kanji if it fails to load. */
  portrait: string;
  kit: Kit;
}

/** Run-long modifiers granted by Tower boons. All default to neutral values. */
export interface Mods {
  maxHpBonus: number;
  strikeMult: number;
  techMult: number;
  techCostDelta: number;
  startCe: number;
  ceRegen: number;
  riposteMult: number;
  /** Extra Black Flash timing window, in ms (UI only). */
  bfWindow: number;
  /** Fraction of strike damage healed. */
  lifesteal: number;
  /** Reverse Cursed Technique: heal per turn while under 35% HP. */
  rct: number;
}

export interface Status {
  kind: StatusKind;
  turns: number;
}

export interface FighterState {
  def: FighterDef;
  power: number;
  defense: number;
  speed: number;
  maxHp: number;
  hp: number;
  ce: number;
  statuses: Status[];
  stunned: boolean;
  stunImmune: boolean;
  domainUsed: boolean;
  domainTurns: number;
  ultimateUsed: boolean;
  mods: Mods;
}

export interface BattleState {
  seed: number;
  turn: number;
  fighters: [FighterState, FighterState];
  /** The enemy's declared move for the current turn (honest intent). */
  intent: MoveId | null;
  winner: Side | null;
  /** Running totals for the results screen. */
  stats: BattleStats;
}

export interface BattleStats {
  damageDealt: [number, number];
  maxHit: [number, number];
  blackFlashes: [number, number];
  domainClash: boolean;
}

export type DamageSource =
  | "strike" | "technique" | "ultimate" | "domain" | "riposte" | "bleed" | "burn" | "domainTick";

export type TurnEvent =
  | { kind: "move"; side: Side; move: MoveId; label: string }
  | { kind: "damage"; target: Side; amount: number; source: DamageSource; blackFlash?: boolean; sureHit?: boolean; guarded?: boolean }
  | { kind: "dodge"; side: Side }
  | { kind: "riposte"; side: Side }
  | { kind: "focus"; side: Side; gained: number; interrupted: boolean }
  | { kind: "status"; target: Side; status: StatusKind | "stun" }
  | { kind: "domainOpen"; side: Side; name: string }
  | { kind: "domainClash"; winner: Side; loser: Side }
  | { kind: "domainEnd"; side: Side }
  | { kind: "stunned"; side: Side }
  | { kind: "heal"; side: Side; amount: number }
  | { kind: "ko"; side: Side };

export interface TurnResult {
  state: BattleState;
  events: TurnEvent[];
}
