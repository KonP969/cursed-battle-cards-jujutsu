import { describe, it, expect } from 'vitest';
import { runBattle } from '../src/battle/battle-engine.js';

const mockChar = (id) => ({
  id,
  stats: { strength: 80, defense: 80, speed: 80 },
  abilities: [{ name: 'Skill', type: 'special' }]
});

describe('runBattle', () => {
  it('produces a winner', () => {
    let last;
    runBattle(mockChar('a'), mockChar('b'), e => { if(e.type==='end') last=e; });
    expect(last.winner === 'a' || last.winner === 'b').toBe(true);
  });
});
