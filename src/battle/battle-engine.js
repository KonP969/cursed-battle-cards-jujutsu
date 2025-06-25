/**
 * Pure battle simulator for two characters.
 * @param {Object} a First character
 * @param {Object} b Second character
 * @param {(ev:object)=>void} onEvent Event emitter
 */
export function runBattle(a, b, onEvent) {
  const hp = {
    [a.id]: 100 + (a.stats.defense || 0),
    [b.id]: 100 + (b.stats.defense || 0)
  };
  let attacker = a;
  let defender = b;
  let turn = 0;
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  while (hp[a.id] > 0 && hp[b.id] > 0) {
    turn++;
    const stats = attacker.stats;
    let dmg = rand(20, 40) * (stats.strength / 100);
    let crit = 1;
    if (Math.random() < stats.speed / 200) {
      crit = 1.5;
      dmg *= crit;
      onEvent({ type: 'crit', attacker: attacker.id });
    }
    if (turn % 3 === 0) {
      const isUlt = Math.random() < 0.1;
      const skill = attacker.abilities.find(x => x.type === (isUlt ? 'ultimate' : 'special'));
      if (skill) {
        dmg += 30;
        onEvent({ type: 'ability', attacker: attacker.id, ability: skill.name });
      }
    }
    hp[defender.id] -= dmg;
    onEvent({ type: 'attack', attacker: attacker.id, defender: defender.id, dmg, hp: hp[defender.id] });
    if (hp[defender.id] <= 0) {
      onEvent({ type: 'ko', winner: attacker.id, loser: defender.id });
      break;
    }
    [attacker, defender] = [defender, attacker];
  }
  const winner = hp[a.id] > hp[b.id] ? a : b;
  onEvent({ type: 'end', winner: winner.id });
}
