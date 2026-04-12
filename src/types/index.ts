
export type CharacterGrade = 'Special' | '1' | '2' | '3' | '4' | 'Unknown';

export interface Character {
  id: string;
  name: string;
  alias?: string[];
  grade: CharacterGrade;
  abilities: string[];
  imageUrl: string;
  power: number;
  defense: number;
  speed: number;
  bio: string;
  hasDomainExpansion: boolean;
  domainName: string | null;
  specialTechniques: string[];
}

export interface Battle {
  id: string;
  charA: Character;
  charB: Character;
  winnerId: string;
  log: BattleEvent[];
  timestamp: number;
}

export interface HpSnapshot {
  hpA: number;
  hpB: number;
}

export type BattleEventType =
  | 'normal_attack'
  | 'special_attack'
  | 'counter_attack'
  | 'cursed_technique'
  | 'domain_expansion';

export interface BattleEvent {
  type: BattleEventType;
  attackerId: string;
  defenderId: string;
  damage: number;
  attackerHpAfter: number;
  defenderHpAfter: number;
  techniqueName?: string;
  text: string;
}

export interface BattleStats {
  rounds: number;
  domainClash: boolean;
  maxDamage: number;
  specialAttacksTotal: number;
  domainExpansionUsed: Record<string, boolean>;
}

export interface BattleCalculation {
  scoreA: number;
  scoreB: number;
  winner: Character;
  loser: Character;
  log: BattleEvent[];
  hpSnapshots: HpSnapshot[];
  stats: BattleStats;
}
