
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
}

export interface Battle {
  id: string;
  charA: Character;
  charB: Character;
  winnerId: string;
  log: string[];
  timestamp: number;
}

export interface HpSnapshot {
  hpA: number;
  hpB: number;
}

export interface BattleCalculation {
  scoreA: number;
  scoreB: number;
  winner: Character;
  loser: Character;
  log: string[];
  hpSnapshots: HpSnapshot[];
}
