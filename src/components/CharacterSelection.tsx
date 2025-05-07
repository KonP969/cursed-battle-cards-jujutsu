
import React, { useEffect } from 'react';
import { useBattleStore } from '../store/battleStore';
import CharacterCard from './CharacterCard';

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
  
  const handleClickRandomCard = (slot: 'A' | 'B') => {
    selectRandomCharacter(slot);
  };
  
  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      <div className="mb-8 text-center">
        <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-jjk-cyan">
          Select Your Fighters
        </h2>
        <p className="text-jjk-light/70 mt-2">
          Choose two jujutsu sorcerers to battle or let fate decide
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6 md:gap-10 justify-center mb-12">
        {/* Character A selection */}
        <div className="w-full md:w-1/3">
          <div className="mb-4">
            <h3 className="font-bebas text-xl text-jjk-purple mb-2">First Fighter</h3>
            <button 
              onClick={() => handleClickRandomCard('A')}
              className="jjk-btn w-full"
            >
              {selectedCharA ? 'Select Another Random' : 'Draw Random Card'}
            </button>
          </div>
          {selectedCharA && <CharacterCard character={selectedCharA} />}
        </div>
        
        {/* Character B selection */}
        <div className="w-full md:w-1/3">
          <div className="mb-4">
            <h3 className="font-bebas text-xl text-jjk-purple mb-2">Second Fighter</h3>
            <button 
              onClick={() => handleClickRandomCard('B')}
              className="jjk-btn w-full"
            >
              {selectedCharB ? 'Select Another Random' : 'Draw Random Card'}
            </button>
          </div>
          {selectedCharB && <CharacterCard character={selectedCharB} />}
        </div>
      </div>
      
      {/* Character browse section */}
      {characters.length > 0 && (
        <div className="mt-12">
          <h3 className="font-bebas text-2xl text-jjk-cyan mb-4">Browse Characters</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {characters.map((character) => (
              <div key={character.id} className="relative">
                {/* Selection buttons overlay */}
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 hover:opacity-100 flex flex-col items-center justify-center gap-2 transition-all duration-300">
                  <button 
                    onClick={() => selectCharacter(character, 'A')}
                    className="px-3 py-1 bg-jjk-cyan/20 hover:bg-jjk-cyan/40 border border-jjk-cyan text-jjk-cyan rounded text-sm"
                  >
                    Select as First
                  </button>
                  <button 
                    onClick={() => selectCharacter(character, 'B')}
                    className="px-3 py-1 bg-jjk-purple/20 hover:bg-jjk-purple/40 border border-jjk-purple text-jjk-purple rounded text-sm"
                  >
                    Select as Second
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
