/**
 * Pure JavaScript battle engine for Jujutsu Kaisen card battles
 * @module BattleEngine
 */

/**
 * Runs a battle between two characters
 * @param {Object} charA - First character object
 * @param {Object} charB - Second character object  
 * @param {Function} onEvent - Event callback function
 * @returns {Object} Battle result with winner and totalTurns
 */
export function runBattle(charA, charB, onEvent) {
  // Initialize battle state
  const battleState = {
    fighters: [
      { ...charA, hp: 100 + charA.stats.defense, maxHp: 100 + charA.stats.defense },
      { ...charB, hp: 100 + charB.stats.defense, maxHp: 100 + charB.stats.defense }
    ],
    turn: 0,
    currentAttacker: 0
  };

  // Determine first attacker by speed
  if (battleState.fighters[1].stats.speed > battleState.fighters[0].stats.speed) {
    battleState.currentAttacker = 1;
  }

  // Battle loop
  while (battleState.fighters[0].hp > 0 && battleState.fighters[1].hp > 0) {
    battleState.turn++;
    const attacker = battleState.fighters[battleState.currentAttacker];
    const defender = battleState.fighters[1 - battleState.currentAttacker];

    // Check for ability usage every 3rd turn
    let abilityUsed = false;
    if (battleState.turn % 3 === 0 && attacker.abilities.length > 0) {
      const abilityChance = Math.random();
      if (abilityChance < 0.1) {
        // 10% chance for ultimate ability
        const ultimateAbility = attacker.abilities.find(a => a.type === 'ultimate');
        if (ultimateAbility) {
          abilityUsed = true;
          const damage = calculateAbilityDamage(attacker, defender, ultimateAbility);
          defender.hp = Math.max(0, defender.hp - damage);
          
          onEvent({
            type: 'ability',
            attacker: attacker.name,
            defender: defender.name,
            ability: ultimateAbility.name,
            damage: damage,
            turn: battleState.turn
          });
        }
      } else {
        // Use special ability
        const specialAbility = attacker.abilities.find(a => a.type === 'special');
        if (specialAbility) {
          abilityUsed = true;
          const damage = calculateAbilityDamage(attacker, defender, specialAbility);
          defender.hp = Math.max(0, defender.hp - damage);
          
          onEvent({
            type: 'ability',
            attacker: attacker.name,
            defender: defender.name,
            ability: specialAbility.name,
            damage: damage,
            turn: battleState.turn
          });
        }
      }
    }

    // Regular attack if no ability used
    if (!abilityUsed) {
      const { damage, isCrit } = calculateAttackDamage(attacker, defender);
      defender.hp = Math.max(0, defender.hp - damage);

      if (isCrit) {
        onEvent({
          type: 'crit',
          attacker: attacker.name,
          defender: defender.name,
          damage: damage,
          turn: battleState.turn
        });
      } else {
        onEvent({
          type: 'attack',
          attacker: attacker.name,
          defender: defender.name,
          damage: damage,
          turn: battleState.turn
        });
      }
    }

    // Check for KO
    if (defender.hp <= 0) {
      onEvent({
        type: 'ko',
        winner: attacker.name,
        loser: defender.name,
        turn: battleState.turn
      });
      break;
    }

    // Switch attacker
    battleState.currentAttacker = 1 - battleState.currentAttacker;
  }

  // Determine winner
  const winner = battleState.fighters[0].hp > 0 ? battleState.fighters[0] : battleState.fighters[1];
  
  onEvent({
    type: 'end',
    winner: winner.name,
    totalTurns: battleState.turn
  });

  return {
    winner: winner,
    totalTurns: battleState.turn
  };
}

/**
 * Calculates basic attack damage with crit chance
 * @param {Object} attacker - Attacking character
 * @param {Object} defender - Defending character
 * @returns {Object} Damage and crit status
 */
function calculateAttackDamage(attacker, defender) {
  const baseDamage = 20 + Math.random() * 20; // 20-40 base damage
  const strengthMultiplier = attacker.stats.strength / 100;
  const critChance = attacker.stats.speed / 200;
  const isCrit = Math.random() < critChance;
  const critMultiplier = isCrit ? 1.5 : 1;
  
  const damage = Math.floor(baseDamage * strengthMultiplier * critMultiplier);
  
  return { damage, isCrit };
}

/**
 * Calculates ability damage (base + 30 extra)
 * @param {Object} attacker - Attacking character
 * @param {Object} defender - Defending character
 * @param {Object} ability - Ability being used
 * @returns {number} Total damage
 */
function calculateAbilityDamage(attacker, defender, ability) {
  const { damage } = calculateAttackDamage(attacker, defender);
  return damage + 30; // Abilities add 30 extra damage
}