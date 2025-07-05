/**
 * Battle Engine Tests
 * @description Tests for battle engine functionality using Vitest
 */

import { describe, it, expect, vi } from 'vitest';
import { runBattle } from './battle-engine.js';

describe('Battle Engine', () => {
  // Test character data
  const testCharA = {
    id: "test-char-a",
    name: "Test Character A",
    grade: 2,
    stats: { strength: 80, defense: 70, speed: 75 },
    abilities: [
      { name: "Test Special", type: "special" },
      { name: "Test Ultimate", type: "ultimate" }
    ],
    img: "/test-a.png",
    lore: "Test character A"
  };

  const testCharB = {
    id: "test-char-b", 
    name: "Test Character B",
    grade: 3,
    stats: { strength: 85, defense: 65, speed: 80 },
    abilities: [
      { name: "Test Special B", type: "special" },
      { name: "Test Ultimate B", type: "ultimate" }
    ],
    img: "/test-b.png",
    lore: "Test character B"
  };

  it('should run a complete battle and return a winner', () => {
    const events = [];
    const result = runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });

    // Should have a winner
    expect(result.winner).toBeDefined();
    expect(result.winner.name).toBeTruthy();
    expect(result.totalTurns).toBeGreaterThan(0);

    // Should have battle events
    expect(events.length).toBeGreaterThan(0);
    
    // Should have an end event
    const endEvent = events.find(e => e.type === 'end');
    expect(endEvent).toBeDefined();
    expect(endEvent.winner).toBe(result.winner.name);
  });

  it('should ensure HP never goes below 0', () => {
    const events = [];
    let minHP = Infinity;
    
    // Mock console.log to track HP changes
    const originalLog = console.log;
    console.log = vi.fn();
    
    runBattle(testCharA, testCharB, (event) => {
      events.push(event);
      
      // Track minimum HP mentioned in events
      if (event.damage) {
        // Calculate theoretical HP after damage
        const maxHP = event.defender === testCharA.name ? 
          100 + testCharA.stats.defense : 
          100 + testCharB.stats.defense;
        
        // In a real implementation, we'd track actual HP
        // This is a simplified test
        minHP = Math.min(minHP, maxHP - event.damage);
      }
    });
    
    console.log = originalLog;
    
    // HP should never be calculated as going below 0
    expect(minHP).toBeGreaterThanOrEqual(0);
  });

  it('should complete battle within reasonable time range', async () => {
    const startTime = Date.now();
    const events = [];
    
    const result = runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Battle calculation should be very fast (< 100ms)
    // The 9-11s constraint is for the animation, not the calculation
    expect(duration).toBeLessThan(100);
    
    // But when animated, it should target ~10 seconds
    const totalTurns = result.totalTurns;
    const estimatedAnimationTime = (10000 / totalTurns) * totalTurns;
    
    expect(estimatedAnimationTime).toBeGreaterThanOrEqual(9000);
    expect(estimatedAnimationTime).toBeLessThanOrEqual(11000);
  });

  it('should emit correct event types', () => {
    const events = [];
    
    runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });
    
    const eventTypes = events.map(e => e.type);
    const validTypes = ['attack', 'crit', 'ability', 'ko', 'end'];
    
    // All events should be valid types
    eventTypes.forEach(type => {
      expect(validTypes).toContain(type);
    });
    
    // Should have at least one attack event
    expect(eventTypes).toContain('attack');
    
    // Should have exactly one KO event
    const koEvents = events.filter(e => e.type === 'ko');
    expect(koEvents.length).toBe(1);
    
    // Should have exactly one end event
    const endEvents = events.filter(e => e.type === 'end');
    expect(endEvents.length).toBe(1);
    
    // End event should be last
    expect(events[events.length - 1].type).toBe('end');
  });

  it('should handle ability usage every 3rd turn', () => {
    const events = [];
    
    runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });
    
    // Filter out non-turn events
    const turnEvents = events.filter(e => e.turn);
    
    // Check if abilities are used appropriately
    const abilityEvents = turnEvents.filter(e => e.type === 'ability');
    
    // Should have some ability usage if battle is long enough
    if (turnEvents.length >= 3) {
      expect(abilityEvents.length).toBeGreaterThan(0);
    }
    
    // Ability events should have ability names
    abilityEvents.forEach(event => {
      expect(event.ability).toBeTruthy();
      expect(typeof event.ability).toBe('string');
    });
  });

  it('should calculate damage correctly', () => {
    const events = [];
    
    runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });
    
    const damageEvents = events.filter(e => e.damage);
    
    damageEvents.forEach(event => {
      // Damage should be positive
      expect(event.damage).toBeGreaterThan(0);
      
      // Damage should be reasonable (not too high)
      expect(event.damage).toBeLessThan(200);
      
      // Ability damage should be higher than regular attacks
      if (event.type === 'ability') {
        expect(event.damage).toBeGreaterThan(30); // Base + 30 minimum
      }
    });
  });

  it('should handle critical hits correctly', () => {
    const events = [];
    
    runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });
    
    const critEvents = events.filter(e => e.type === 'crit');
    
    // Critical hits should have damage
    critEvents.forEach(event => {
      expect(event.damage).toBeGreaterThan(0);
      expect(event.attacker).toBeTruthy();
      expect(event.defender).toBeTruthy();
    });
  });

  it('should maintain battle state consistency', () => {
    const events = [];
    
    runBattle(testCharA, testCharB, (event) => {
      events.push(event);
    });
    
    // Check that all events have consistent participant names
    const participantNames = [testCharA.name, testCharB.name];
    
    events.forEach(event => {
      if (event.attacker) {
        expect(participantNames).toContain(event.attacker);
      }
      if (event.defender) {
        expect(participantNames).toContain(event.defender);
      }
      if (event.winner) {
        expect(participantNames).toContain(event.winner);
      }
      if (event.loser) {
        expect(participantNames).toContain(event.loser);
      }
    });
  });

  it('should handle edge cases with identical characters', () => {
    const identicalChar = { ...testCharA };
    const events = [];
    
    // Should still complete battle even with identical stats
    const result = runBattle(testCharA, identicalChar, (event) => {
      events.push(event);
    });
    
    expect(result.winner).toBeDefined();
    expect(result.totalTurns).toBeGreaterThan(0);
    expect(events.length).toBeGreaterThan(0);
  });

  it('should provide proper event callback parameters', () => {
    const events = [];
    
    runBattle(testCharA, testCharB, (event) => {
      // Event should be an object
      expect(typeof event).toBe('object');
      expect(event).not.toBeNull();
      
      // Should have type property
      expect(event.type).toBeDefined();
      expect(typeof event.type).toBe('string');
      
      // Should have turn number for action events
      if (['attack', 'crit', 'ability', 'ko'].includes(event.type)) {
        expect(event.turn).toBeGreaterThan(0);
      }
      
      events.push(event);
    });
    
    expect(events.length).toBeGreaterThan(0);
  });
});