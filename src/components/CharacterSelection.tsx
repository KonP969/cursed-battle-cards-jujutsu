import React, { useEffect } from 'react';
import { useBattleStore } from '../store/battleStore';
import CharacterCard from './CharacterCard';
import { t } from "../utils/translation";
import { preloadCharacterImages, prefetchApiImages, clearImageCache } from '../utils/imageUtils';

const CharacterSelection = () => {
  const { 
    characters,
    selectedCharA,
    selectedCharB,
    loadCharacters,
    selectRandomCharacter,
    selectCharacter
  } = useBattleStore();
  
  useEffect(() => {
    loadCharacters();
  }, [loadCharacters]);
  
  // Clear cache and preload character images when characters are loaded
  useEffect(() => {
    if (characters.length > 0) {
      // Clear any old cached images to ensure correct mapping
      clearImageCache();
      
      // Basic preload for immediate display
      preloadCharacterImages(characters.map(char => char.name));
      
      // More thorough prefetch from API with verification and rate limiting
      setTimeout(() => {
        console.log('Starting API image prefetch with verification...');
        prefetchApiImages().catch(error => {
          console.error("Failed to prefetch API images:", error);
        });
      }, 3000); // Increased delay to avoid immediate rate limiting
    }
  }, [characters]);
  
  const handleClickRandomCard = (slot: 'A' | 'B') => {
    selectRandomCharacter(slot);
  };
  
  // Debug function to manually trigger image refresh
  const handleRefreshImages = () => {
    console.log('Manually refreshing images...');
    clearImageCache();
    setTimeout(() => {
      prefetchApiImages().catch(error => {
        console.error("Failed to refresh images:", error);
      });
    }, 1000);
  };
  
  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      <div className="mb-8 text-center">
        <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-jjk-cyan">
          {t("selectFighters")}
        </h2>
        <p className="text-jjk-light/70 mt-2">
          {t("selectFightersDescription")}
        </p>
        
        {/* Debug button - remove in production */}
        <button 
          onClick={handleRefreshImages}
          className="mt-2 text-xs text-jjk-cyan/50 hover:text-jjk-cyan underline"
        >
          Debug: Refresh Images
        </button>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6 md:gap-10 justify-center mb-12">
        {/* Character A selection */}
        <div className="w-full md:w-1/3">
          <div className="mb-4">
            <h3 className="font-bebas text-xl text-jjk-purple mb-2">{t("firstFighter")}</h3>
            <button 
              onClick={() => handleClickRandomCard('A')}
              className="jjk-btn w-full"
            >
              {selectedCharA ? t("selectAnotherRandom") : t("drawRandomCard")}
            </button>
          </div>
          {selectedCharA && <CharacterCard character={selectedCharA} />}
        </div>
        
        {/* Character B selection */}
        <div className="w-full md:w-1/3">
          <div className="mb-4">
            <h3 className="font-bebas text-xl text-jjk-purple mb-2">{t("secondFighter")}</h3>
            <button 
              onClick={() => handleClickRandomCard('B')}
              className="jjk-btn w-full"
            >
              {selectedCharB ? t("selectAnotherRandom") : t("drawRandomCard")}
            </button>
          </div>
          {selectedCharB && <CharacterCard character={selectedCharB} />}
        </div>
      </div>
      
      {/* Character browse section */}
      {characters.length > 0 && (
        <div className="mt-12">
          <h3 className="font-bebas text-2xl text-jjk-cyan mb-4">{t("browseCharacters")}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {characters.map((character) => (
              <div key={character.id} className="relative">
                {/* Selection buttons overlay */}
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 hover:opacity-100 flex flex-col items-center justify-center gap-2 transition-all duration-300">
                  <button 
                    onClick={() => selectCharacter(character, 'A')}
                    className="px-3 py-1 bg-jjk-cyan/20 hover:bg-jjk-cyan/40 border border-jjk-cyan text-jjk-cyan rounded text-sm"
                  >
                    {t("selectAsFirst")}
                  </button>
                  <button 
                    onClick={() => selectCharacter(character, 'B')}
                    className="px-3 py-1 bg-jjk-purple/20 hover:bg-jjk-purple/40 border border-jjk-purple text-jjk-purple rounded text-sm"
                  >
                    {t("selectAsSecond")}
                  </button>
                </div>
                <CharacterCard character={character} showStats={false} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CharacterSelection;
