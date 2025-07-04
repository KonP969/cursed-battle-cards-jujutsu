import { create } from 'zustand';
import { Character, Battle, BattleCalculation } from '../types';
import { calculateBattleResult, getRandomCharacter } from '../utils/battleUtils';
import { addCharacterImageMapping } from '../utils/imageUtils';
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
  loadCharacters: () => Promise<void>;
  selectRandomCharacter: (slot: 'A' | 'B') => void;
  selectCharacter: (character: Character, slot: 'A' | 'B') => void;
  startBattle: () => void;
  resetBattle: () => void;
  saveBattleToHistory: (battle: Battle) => void;
  addNewCharacter: (character: Character) => void;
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
  
  loadCharacters: async () => {
    set({ isLoading: true });
    
    try {
      // In a real app, this would fetch from an API
      // For now, we'll use our local JSON file
      const loadedCharacters = characters as Character[];
      
      // Ensure all characters have image mappings
      loadedCharacters.forEach(character => {
        addCharacterImageMapping(character.name, character.imageUrl);
      });
      
      console.log(`✅ Loaded ${loadedCharacters.length} characters with image mappings`);
      set({ characters: loadedCharacters });
    } catch (error) {
      console.error("Failed to load characters:", error);
      // Fallback to local data in case of API failure
      const fallbackCharacters = characters as Character[];
      fallbackCharacters.forEach(character => {
        addCharacterImageMapping(character.name, character.imageUrl);
      });
      set({ characters: fallbackCharacters });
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
    
    set({ battleInProgress: true });
    
    setTimeout(() => {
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
        battleInProgress: false
      });
      
      // Save to history
      get().saveBattleToHistory(battle);
    }, 3000); // Simulate battle calculation time
  },
  
  resetBattle: () => {
    set({
      selectedCharA: null,
      selectedCharB: null,
      currentBattle: null,
      battleResult: null,
      battleInProgress: false
    });
  },
  
  saveBattleToHistory: (battle) => {
    set((state) => ({
      battleHistory: [battle, ...state.battleHistory].slice(0, 10) // Keep only last 10 battles
    }));
  },
  
  addNewCharacter: (character) => {
    // Automatically create image mapping for new character
    const imagePath = addCharacterImageMapping(character.name, character.imageUrl);
    
    // Update character with confirmed image path
    const updatedCharacter = { ...character, imageUrl: imagePath };
    
    set((state) => ({
      characters: [...state.characters, updatedCharacter]
    }));
    
    console.log(`✅ Added new character: ${character.name} with image mapping`);
  }
}));
