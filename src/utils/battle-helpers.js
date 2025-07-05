/**
 * Battle Helper Utilities
 * @module BattleHelpers
 */

/**
 * Validates character object structure
 * @param {Object} character - Character object to validate
 * @returns {boolean} True if valid character
 */
export function validateCharacter(character) {
  if (!character || typeof character !== 'object') {
    return false;
  }

  // Required fields
  const requiredFields = ['id', 'name', 'grade', 'stats', 'abilities'];
  for (const field of requiredFields) {
    if (!(field in character)) {
      console.warn(`Character missing required field: ${field}`);
      return false;
    }
  }

  // Validate stats structure
  if (!character.stats || typeof character.stats !== 'object') {
    console.warn('Character stats must be an object');
    return false;
  }

  const requiredStats = ['strength', 'defense', 'speed'];
  for (const stat of requiredStats) {
    if (!(stat in character.stats) || typeof character.stats[stat] !== 'number') {
      console.warn(`Character missing or invalid stat: ${stat}`);
      return false;
    }
  }

  // Validate abilities
  if (!Array.isArray(character.abilities)) {
    console.warn('Character abilities must be an array');
    return false;
  }

  for (const ability of character.abilities) {
    if (!ability.name || !ability.type) {
      console.warn('Ability must have name and type');
      return false;
    }
  }

  return true;
}

/**
 * Calculates total character power rating
 * @param {Object} character - Character object
 * @returns {number} Power rating
 */
export function calculatePowerRating(character) {
  if (!validateCharacter(character)) {
    return 0;
  }

  const { strength, defense, speed } = character.stats;
  const basePower = strength + defense + speed;
  
  // Grade multiplier (4 = Special is highest)
  const gradeMultiplier = character.grade === 4 ? 1.2 : 
                         character.grade === 3 ? 1.1 :
                         character.grade === 2 ? 1.0 : 0.9;
  
  // Ability bonus
  const abilityBonus = character.abilities.length * 5;
  
  return Math.floor(basePower * gradeMultiplier + abilityBonus);
}

/**
 * Generates random character name variants
 * @returns {string} Random character name
 */
export function generateRandomName() {
  const firstNames = ['Akira', 'Kenji', 'Yuki', 'Sato', 'Ryu', 'Kage', 'Shin'];
  const lastNames = ['Yamamoto', 'Tanaka', 'Watanabe', 'Ito', 'Sasaki', 'Kato', 'Mori'];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  
  return `${firstName} ${lastName}`;
}

/**
 * Creates a random character for testing
 * @returns {Object} Random character object
 */
export function createRandomCharacter() {
  const id = `random-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const name = generateRandomName();
  const grade = Math.floor(Math.random() * 4) + 1; // 1-4
  
  const stats = {
    strength: 50 + Math.floor(Math.random() * 50), // 50-100
    defense: 50 + Math.floor(Math.random() * 50),  // 50-100
    speed: 50 + Math.floor(Math.random() * 50)     // 50-100
  };
  
  const abilityNames = [
    'Shadow Strike', 'Lightning Bolt', 'Fire Blast', 'Ice Shard',
    'Wind Slash', 'Earth Shake', 'Water Wave', 'Light Beam',
    'Dark Void', 'Thunder Crash', 'Flame Burst', 'Frost Bite'
  ];
  
  const abilities = [];
  const numAbilities = Math.floor(Math.random() * 3) + 1; // 1-3 abilities
  
  for (let i = 0; i < numAbilities; i++) {
    const abilityName = abilityNames[Math.floor(Math.random() * abilityNames.length)];
    const abilityType = Math.random() < 0.3 ? 'ultimate' : 'special';
    
    abilities.push({
      name: abilityName,
      type: abilityType
    });
  }
  
  return {
    id,
    name,
    grade,
    stats,
    abilities,
    img: `/assets/random-${id}.png`,
    lore: `A mysterious sorcerer with ${abilities.length} unique abilities.`
  };
}

/**
 * Formats battle event messages for display
 * @param {Object} event - Battle event object
 * @returns {string} Formatted message
 */
export function formatBattleEvent(event) {
  switch (event.type) {
    case 'attack':
      return `⚔️ ${event.attacker} attacks ${event.defender} for ${event.damage} damage!`;
    
    case 'crit':
      return `💥 CRITICAL! ${event.attacker} deals ${event.damage} damage to ${event.defender}!`;
    
    case 'ability':
      return `✨ ${event.attacker} uses "${event.ability}" on ${event.defender} for ${event.damage} damage!`;
    
    case 'ko':
      return `💀 ${event.loser} has been defeated! ${event.winner} is victorious!`;
    
    case 'end':
      return `🏆 Battle concluded! ${event.winner} wins after ${event.totalTurns} turns!`;
    
    default:
      return `❓ Unknown event: ${event.type}`;
  }
}

/**
 * Calculates battle statistics
 * @param {Array} events - Array of battle events
 * @returns {Object} Battle statistics
 */
export function calculateBattleStats(events) {
  const stats = {
    totalTurns: 0,
    totalDamage: 0,
    criticalHits: 0,
    abilitiesUsed: 0,
    averageDamage: 0,
    duration: 0
  };
  
  const damageEvents = events.filter(e => e.damage);
  
  stats.totalDamage = damageEvents.reduce((sum, e) => sum + e.damage, 0);
  stats.criticalHits = events.filter(e => e.type === 'crit').length;
  stats.abilitiesUsed = events.filter(e => e.type === 'ability').length;
  stats.averageDamage = damageEvents.length > 0 ? stats.totalDamage / damageEvents.length : 0;
  
  const endEvent = events.find(e => e.type === 'end');
  if (endEvent) {
    stats.totalTurns = endEvent.totalTurns;
    stats.duration = stats.totalTurns * 500; // Estimated duration in ms
  }
  
  return stats;
}

/**
 * Compares two characters and predicts winner
 * @param {Object} charA - First character
 * @param {Object} charB - Second character
 * @returns {Object} Prediction analysis
 */
export function predictBattleOutcome(charA, charB) {
  const powerA = calculatePowerRating(charA);
  const powerB = calculatePowerRating(charB);
  
  const analysis = {
    favoriteId: powerA > powerB ? charA.id : charB.id,
    favoriteName: powerA > powerB ? charA.name : charB.name,
    powerDifference: Math.abs(powerA - powerB),
    confidence: Math.min(90, (Math.abs(powerA - powerB) / Math.max(powerA, powerB)) * 100),
    factors: []
  };
  
  // Speed advantage
  if (Math.abs(charA.stats.speed - charB.stats.speed) > 20) {
    const fasterChar = charA.stats.speed > charB.stats.speed ? charA : charB;
    analysis.factors.push(`${fasterChar.name} has significant speed advantage`);
  }
  
  // Ability count
  if (Math.abs(charA.abilities.length - charB.abilities.length) > 1) {
    const moreAbilities = charA.abilities.length > charB.abilities.length ? charA : charB;
    analysis.factors.push(`${moreAbilities.name} has more abilities`);
  }
  
  // Grade advantage
  if (charA.grade !== charB.grade) {
    const higherGrade = charA.grade > charB.grade ? charA : charB;
    analysis.factors.push(`${higherGrade.name} has higher grade`);
  }
  
  return analysis;
}