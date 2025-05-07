
import { BattleCalculation, Character } from "../types";

export const calculateBattleResult = (
  charA: Character,
  charB: Character
): BattleCalculation => {
  // Generate a random factor between 0.85 and 1.15
  const randomFactorA = 0.85 + Math.random() * 0.3;
  const randomFactorB = 0.85 + Math.random() * 0.3;

  // Calculate battle scores based on the formula
  const scoreA = (charA.power * 1.2 + charA.defense + charA.speed * 0.8) * randomFactorA;
  const scoreB = (charB.power * 1.2 + charB.defense + charB.speed * 0.8) * randomFactorB;

  // Determine winner
  const winner = scoreA > scoreB ? charA : charB;
  const loser = scoreA > scoreB ? charB : charA;
  
  // Generate battle log
  const log = generateBattleLog(charA, charB, scoreA, scoreB);

  return {
    scoreA,
    scoreB,
    winner,
    loser,
    log
  };
};

export const generateBattleLog = (
  charA: Character,
  charB: Character,
  scoreA: number,
  scoreB: number
): string[] => {
  const log: string[] = [];
  
  // Introduction
  log.push(`Battle begins between ${charA.name} and ${charB.name}!`);
  
  // Random ability usage (2-4 exchanges)
  const exchanges = 2 + Math.floor(Math.random() * 3);
  const fighters = [
    { char: charA, score: scoreA },
    { char: charB, score: scoreB }
  ];
  
  // Sort fighters by speed to determine who attacks first
  fighters.sort((a, b) => b.char.speed - a.char.speed);
  
  for (let i = 0; i < exchanges; i++) {
    for (const fighter of fighters) {
      const opponent = fighter.char.id === charA.id ? charB : charA;
      const ability = getRandomElement(fighter.char.abilities) || "basic attack";
      
      const effectiveness = Math.random();
      if (effectiveness > 0.7) {
        log.push(`${fighter.char.name} launches a devastating ${ability}!`);
        log.push(`${opponent.name} takes significant damage!`);
      } else if (effectiveness > 0.3) {
        log.push(`${fighter.char.name} uses ${ability}.`);
        log.push(`${opponent.name} partially blocks the attack.`);
      } else {
        log.push(`${fighter.char.name} attempts to use ${ability} but fails to land effectively.`);
        log.push(`${opponent.name} evades the attack!`);
      }
    }
  }
  
  // Final move
  const winner = scoreA > scoreB ? charA : charB;
  const loser = scoreA > scoreB ? charB : charA;
  const winningMove = getRandomElement(winner.abilities) || "final attack";
  
  log.push(`In a decisive moment, ${winner.name} concentrates their cursed energy...`);
  log.push(`${winner.name} unleashes a powerful ${winningMove}!`);
  log.push(`${loser.name} is unable to withstand the attack!`);
  log.push(`The battle concludes with ${winner.name}'s victory!`);
  
  return log;
};

// Helper function to get a random element from an array
const getRandomElement = <T>(array: T[]): T | undefined => {
  if (!array || array.length === 0) return undefined;
  return array[Math.floor(Math.random() * array.length)];
};

// Get random character from array
export const getRandomCharacter = (characters: Character[]): Character => {
  return characters[Math.floor(Math.random() * characters.length)];
};
