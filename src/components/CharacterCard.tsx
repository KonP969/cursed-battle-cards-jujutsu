import React, { useState, useEffect } from 'react';
import { Character } from '../types';
import { t } from '../utils/translation';
import { getCharacterImageUrl, fetchCharacterImage } from '../utils/imageUtils';

interface CharacterCardProps {
  character: Character;
  flipped?: boolean;
  onClick?: () => void;
  showStats?: boolean;
  isWinner?: boolean;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ 
  character, 
  flipped = false, 
  onClick,
  showStats = true,
  isWinner = false
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageUrl, setImageUrl] = useState(() =>
    character.imageUrl || getCharacterImageUrl(character.name)
  );
  
  // Update image URL if a better one becomes available
  useEffect(() => {
    const checkForBetterImage = async () => {
      try {
        // Force refresh the image
        const freshImageUrl = character.imageUrl || getCharacterImageUrl(character.name);
        if (freshImageUrl !== imageUrl) {
          console.log(`Updating image for ${character.name}: ${freshImageUrl}`);
          setImageUrl(freshImageUrl);
        }
        
        // Try to get character ID from mapping
        const characterIdMatch = imageUrl.match(/api-character-(\d+)\.jpg$/);
        if (characterIdMatch && characterIdMatch[1]) {
          const id = characterIdMatch[1];
          const betterUrl = await fetchCharacterImage(id);
          if (betterUrl && betterUrl !== imageUrl) {
            console.log(`Updating image for ${character.name} with API result: ${betterUrl}`);
            setImageUrl(betterUrl);
          }
        }
      } catch (err) {
        console.error(`Error updating image for ${character.name}:`, err);
      }
    };
    
    checkForBetterImage();
  }, [character.name, character.imageUrl, imageUrl]);

  // Poll the cache for a better image shortly after mount
  useEffect(() => {
    let attempts = 0;
    const interval = setInterval(() => {
      attempts += 1;
      const fresh = character.imageUrl || getCharacterImageUrl(character.name);
      if (fresh !== imageUrl) {
        setImageUrl(fresh);
      }
      if (fresh !== '/placeholder.svg' || attempts >= 5) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [character.name, character.imageUrl]);
  
  console.log(`Rendering CharacterCard for: ${character.name}, Image URL: ${imageUrl}`);

  return (
    <div 
      onClick={onClick} 
      className={`glass-card rounded-lg overflow-hidden w-full max-w-sm cursor-pointer transform transition-all duration-500 ${flipped ? 'rotate-y-180' : ''} ${isWinner ? 'animate-pulse-glow z-10' : ''}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        {/* Character image with fallback to placeholder */}
        <div className="absolute inset-0 bg-gradient-to-b from-jjk-purple/20 to-jjk-cyan/20">
          <img 
            src={imageError ? "/placeholder.svg" : imageUrl}
            alt={character.name} 
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              console.error(`Error loading image for ${character.name}: ${imageUrl}`);
              setImageError(true);
              const target = e.target as HTMLImageElement;
              target.src = "/placeholder.svg";
            }}
          />
        </div>
        
        {/* Character grade badge */}
        <div className="absolute top-2 right-2 px-2 py-1 rounded bg-jjk-dark/80 text-jjk-cyan border border-jjk-cyan/50 font-bebas">
          {t("grade")}: {character.grade}
        </div>
        
        {/* Character name banner */}
        <div className="absolute bottom-0 left-0 right-0 bg-jjk-dark/80 backdrop-blur-sm px-4 py-3 border-t border-jjk-cyan/30">
          <h3 className="font-bebas text-xl tracking-wider text-jjk-cyan">{character.name}</h3>
          {character.alias && character.alias.length > 0 && (
            <p className="text-xs text-jjk-light/70 italic">{character.alias.join(" • ")}</p>
          )}
        </div>
      </div>
      
      {/* Stats and other information */}
      {showStats && (
        <div className="p-4 space-y-3">
          {/* Stats */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-jjk-light/70">{t("power")}</span>
              <span className="text-xs font-semibold text-jjk-cyan">{character.power}</span>
            </div>
            <div className="w-full bg-jjk-dark/50 rounded-full h-2">
              <div className="stat-bar" style={{ width: `${character.power}%` }}></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-xs text-jjk-light/70">{t("defense")}</span>
              <span className="text-xs font-semibold text-jjk-cyan">{character.defense}</span>
            </div>
            <div className="w-full bg-jjk-dark/50 rounded-full h-2">
              <div className="stat-bar" style={{ width: `${character.defense}%` }}></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-xs text-jjk-light/70">{t("speed")}</span>
              <span className="text-xs font-semibold text-jjk-cyan">{character.speed}</span>
            </div>
            <div className="w-full bg-jjk-dark/50 rounded-full h-2">
              <div className="stat-bar" style={{ width: `${character.speed}%` }}></div>
            </div>
          </div>
          
          {/* Abilities */}
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-jjk-purple mb-2">{t("abilities")}</h4>
            <div className="flex flex-wrap gap-2">
              {character.abilities.map((ability, index) => (
                <span key={index} className="text-xs bg-jjk-dark/50 px-2 py-1 rounded border border-jjk-purple/30">
                  {ability}
                </span>
              ))}
            </div>
          </div>
          
          {/* Bio - shortened version */}
          <div className="mt-3">
            <p className="text-xs text-jjk-light/80 line-clamp-3">{character.bio}</p>
          </div>
        </div>
      )}
      
      {/* Winner indicator */}
      {isWinner && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-jjk-dark/80 backdrop-blur-sm px-8 py-4 rounded-lg border border-jjk-cyan shadow-[0_0_30px_rgba(59,245,255,0.6)] transform -rotate-12">
            <h3 className="font-bebas text-3xl tracking-wider text-jjk-cyan">{t("winner")}</h3>
          </div>
        </div>
      )}
    </div>
  );
};

export default CharacterCard;
