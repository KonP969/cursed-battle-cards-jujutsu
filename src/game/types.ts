export type Side = 0 | 1; // 0 = player, 1 = enemy

export type TechniqueEffect = "bleed" | "burn" | "weaken" | "stun" | "pierce";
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

// ---------- cards ----------

export type CardType = "attack" | "skill" | "power" | "special";
export type CardRarity = "starter" | "common" | "signature" | "special";

export interface Statuses {
  /** Takes +50% damage. Turns. */
  vulnerable: number;
  /** Deals -25% damage. Turns. */
  weak: number;
  /** Takes N at round end, then N-1. */
  bleed: number;
  /** Takes 4 at round end. Turns. */
  burn: number;
  /** Nobara's nails, detonated by Rezonans. */
  nails: number;
  /** Flat bonus to every hit. Lasts the whole fight. */
  strength: number;
}
export type StatusKey = keyof Statuses;

export interface CardCtx {
  readonly combat: Combat;
  /** Hits the enemy `hits` times; returns total HP damage dealt. */
  attack(base: number, o?: { hits?: number; pierce?: boolean }): number;
  block(n: number): void;
  ce(n: number): void;
  draw(n: number): void;
  debuff(key: StatusKey, n: number): void;
  buff(key: StatusKey, n: number): void;
  stun(): void;
  summon(name: string, dmg: number, turns: number): void;
  addCard(id: string): void;
  heal(n: number): void;
  openDomain(): void;
  infinity(): void;
  mark(color: "blue" | "red"): void;
  stripBlock(): void;
}

export interface CardDef {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  rarity: CardRarity;
  text: string;
  /** Fighter id for signature cards. */
  owner?: string;
  exhaust?: boolean;
  /** Played through the Black Flash timing ring. */
  blackFlash?: boolean;
  play(c: CardCtx): void;
}

export interface CardInst {
  uid: number;
  id: string;
}

// ---------- combat ----------

export interface Summon {
  name: string;
  dmg: number;
  turns: number;
}

export type IntentKind = "attack" | "heavy" | "defend" | "debuff" | "domain" | "stunned";

export interface Intent {
  kind: IntentKind;
  label: string;
  damage: number;
  hits: number;
  block: number;
  strength: number;
  apply: { key: StatusKey; n: number }[];
  pierce: boolean;
  stunPlayer: boolean;
}

export interface PlayerState {
  def: FighterDef;
  hp: number;
  maxHp: number;
  block: number;
  st: Statuses;
  ap: number;
  apMax: number;
  ce: number;
  hand: CardInst[];
  draw: CardInst[];
  discard: CardInst[];
  exhausted: CardInst[];
  summons: Summon[];
  domainTurns: number;
  specialGranted: boolean;
  marks: { blue: boolean; red: boolean };
  bfStreak: number;
  infinity: boolean;
  /** Loses 1 AP next turn. */
  stunned: boolean;
  artifacts: string[];
  cardsThisTurn: number;
  handSize: number;
}

export interface EnemyState {
  def: FighterDef;
  power: number;
  defense: number;
  speed: number;
  hp: number;
  maxHp: number;
  block: number;
  st: Statuses;
  intent: Intent;
  domainTurns: number;
  domainUsed: boolean;
  stunImmune: boolean;
  actions: number;
  lastKind: IntentKind | null;
  boss: boolean;
}

export interface CombatStats {
  damageDealt: number;
  damageTaken: number;
  maxHit: number;
  blackFlashes: number;
  cardsPlayed: number;
  domainClash: boolean;
}

export interface Combat {
  seed: number;
  turn: number;
  uid: number;
  player: PlayerState;
  enemy: EnemyState;
  winner: Side | null;
  stats: CombatStats;
}

export type CombatEvent =
  | { kind: "card"; id: string; name: string; blackFlash?: boolean }
  | { kind: "damage"; target: Side; amount: number; blocked: number; source: string; blackFlash?: boolean }
  | { kind: "block"; side: Side; amount: number }
  | { kind: "status"; target: Side; key: StatusKey | "stun" | "infinity"; n: number }
  | { kind: "energy"; amount: number }
  | { kind: "draw"; n: number }
  | { kind: "addCard"; id: string; name: string }
  | { kind: "summon"; name: string }
  | { kind: "enemyAct"; intent: IntentKind; label: string }
  | { kind: "domainOpen"; side: Side; name: string }
  | { kind: "domainClash"; winner: Side }
  | { kind: "domainEnd"; side: Side }
  | { kind: "heal"; side: Side; amount: number }
  | { kind: "nullified" }
  | { kind: "turn"; turn: number }
  | { kind: "ko"; side: Side };

export interface StepResult {
  state: Combat;
  events: CombatEvent[];
}

/** One recorded player action, replayable through the deterministic engine. */
export type Action = ["p", number, boolean] | ["e"];
