
import { create } from 'zustand';
import { Character, Battle, BattleCalculation, BattleEventType, BattleStats } from '../types';
import { calculateBattleResult, getRandomCharacter } from '../utils/battleUtils';
import characters from '../data/characters.json';

interface BattleStore {
  characters: Character[];
  selectedCharA: Character | null;
  selectedCharB: Character | null;
  currentBattle: Battle | null;
  battleResult: BattleCalculation | null;
  battleHistory: Battle[];
  isLoading: boolean;
  battleInProgress: boolean;
  currentEventType: BattleEventType | null;
  battleStats: BattleStats | null;
  loadCharacters: () => Promise<void>;
  selectRandomCharacter: (slot: 'A' | 'B') => void;
  selectCharacter: (character: Character, slot: 'A' | 'B') => void;
  startBattle: () => void;
  resetBattle: () => void;
  saveBattleToHistory: (battle: Battle) => void;
  setCurrentEventType: (type: BattleEventType | null) => void;
}

export const useBattleStore = create<BattleStore>((set, get) => ({
  characters: [],
  selectedCharA: null,
  selectedCharB: null,
  currentBattle: null,
  battleResult: null,
  battleHistory: [],
  isLoading: false,
  battleInProgress: false,
  currentEventType: null,
  battleStats: null,
  
  loadCharacters: async () => {
    set({ isLoading: true });
    
    try {
      // In a real app, this would fetch from an API
      // For now, we'll use our local JSON file
      set({ characters: characters as Character[] });
    } catch (error) {
      console.error("Failed to load characters:", error);
      // Fallback to local data in case of API failure
      set({ characters: characters as Character[] });
    } finally {
      set({ isLoading: false });
    }
  },
  
  selectRandomCharacter: (slot) => {
    const { characters } = get();
    if (!characters.length) return;
    
    const randomChar = getRandomCharacter(characters);
    
    if (slot === 'A') {
      set({ selectedCharA: randomChar });
    } else {
      set({ selectedCharB: randomChar });
    }
  },
  
  selectCharacter: (character, slot) => {
    if (slot === 'A') {
      set({ selectedCharA: character });
    } else {
      set({ selectedCharB: character });
    }
  },
  
  startBattle: () => {
    const { selectedCharA, selectedCharB } = get();
    if (!selectedCharA || !selectedCharB) return;

    const battleResult = calculateBattleResult(selectedCharA, selectedCharB);

    const battle: Battle = {
      id: `battle-${Date.now()}`,
      charA: selectedCharA,
      charB: selectedCharB,
      winnerId: battleResult.winner.id,
      log: battleResult.log,
      timestamp: Date.now()
    };

    set({
      battleResult,
      currentBattle: battle,
      battleInProgress: false,
      battleStats: battleResult.stats,
      currentEventType: null,
    });
    get().saveBattleToHistory(battle);
  },
  
  resetBattle: () => {
    set({
      selectedCharA: null,
      selectedCharB: null,
      currentBattle: null,
      battleResult: null,
      battleInProgress: false,
      currentEventType: null,
      battleStats: null,
    });
  },
  
  saveBattleToHistory: (battle) => {
    set((state) => ({
      battleHistory: [battle, ...state.battleHistory].slice(0, 10) // Keep only last 10 battles
    }));
  },

  setCurrentEventType: (type) => {
    set({ currentEventType: type });
  },
}));
