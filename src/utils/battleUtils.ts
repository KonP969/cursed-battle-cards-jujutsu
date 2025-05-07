
import { BattleCalculation, Character } from "../types";
import { formatMessage } from "./translation";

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
  log.push(formatMessage("battleBegins", charA.name, charB.name));
  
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
        log.push(formatMessage("launchesDev", fighter.char.name, ability));
        log.push(formatMessage("takesDamage", opponent.name));
      } else if (effectiveness > 0.3) {
        log.push(formatMessage("uses", fighter.char.name, ability));
        log.push(formatMessage("partiallyBlocks", opponent.name));
      } else {
        log.push(formatMessage("attemptsUse", fighter.char.name, ability));
        log.push(formatMessage("evades", opponent.name));
      }
    }
  }
  
  // Final move
  const winner = scoreA > scoreB ? charA : charB;
  const loser = scoreA > scoreB ? charB : charA;
  const winningMove = getRandomElement(winner.abilities) || "final attack";
  
  log.push(formatMessage("concentrates", winner.name));
  log.push(formatMessage("unleashes", winner.name, winningMove));
  log.push(formatMessage("unableWithstand", loser.name));
  log.push(formatMessage("concludes", winner.name));
  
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
