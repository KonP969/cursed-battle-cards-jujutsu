
import React, { useState, useEffect } from 'react';
import { useBattleStore } from '../store/battleStore';
import CharacterCard from './CharacterCard';
import { t } from "../utils/translation";

const Battle = () => {
  const { 
    selectedCharA, 
    selectedCharB,
    battleResult,
    startBattle,
    resetBattle,
    battleInProgress
  } = useBattleStore();
  
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  
  useEffect(() => {
    if (battleInProgress && countdown === null) {
      setCountdown(3);
      
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [battleInProgress, countdown]);
  
  useEffect(() => {
    if (battleResult && !showLog) {
      setShowLog(true);
      setCurrentLogIndex(0);
      
      const timer = setInterval(() => {
        setCurrentLogIndex(prev => {
          if (prev >= battleResult.log.length - 1) {
            clearInterval(timer);
            return prev;
          }
          return prev + 1;
        });
      }, 2000);
      
      return () => clearInterval(timer);
    }
  }, [battleResult, showLog]);
  
  if (!selectedCharA || !selectedCharB) {
    return null;
  }
  
  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      {/* Battle header */}
      <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-center text-jjk-cyan mb-8">
        {battleResult ? t("battleResults") : t("jujutsuShowdown")}
      </h2>
      
      {/* Battle arena */}
      <div className="relative">
        {countdown !== null && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <span className="font-bebas text-8xl text-jjk-cyan animate-pulse">
              {countdown}
            </span>
          </div>
        )}
        
        {/* Characters */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-10 items-center justify-center mb-8">
          <div className={`w-full md:w-2/5 transition-all duration-500 ${battleResult && battleResult.winner.id !== selectedCharA.id ? 'opacity-70 scale-90' : ''}`}>
            <CharacterCard 
              character={selectedCharA} 
              isWinner={battleResult?.winner.id === selectedCharA.id}
            />
          </div>
          
          <div className="w-20 h-20 flex items-center justify-center">
            <div className="font-bebas text-4xl text-jjk-purple">{t("vs")}</div>
          </div>
          
          <div className={`w-full md:w-2/5 transition-all duration-500 ${battleResult && battleResult.winner.id !== selectedCharB.id ? 'opacity-70 scale-90' : ''}`}>
            <CharacterCard 
              character={selectedCharB} 
              isWinner={battleResult?.winner.id === selectedCharB.id}
            />
          </div>
        </div>
        
        {/* Battle log */}
        {showLog && battleResult && (
          <div className="glass-card p-6 rounded-lg mb-8 max-h-60 overflow-y-auto">
            <h3 className="font-bebas text-2xl text-jjk-purple mb-4">{t("battleLog")}</h3>
            <div className="space-y-2">
              {battleResult.log.slice(0, currentLogIndex + 1).map((entry, index) => (
                <p 
                  key={index} 
                  className={`text-sm ${index === currentLogIndex ? 'text-jjk-cyan animate-pulse' : 'text-jjk-light/90'}`}
                >
                  {entry}
                </p>
              ))}
            </div>
          </div>
        )}
        
        {/* Battle controls */}
        <div className="flex justify-center mt-8 space-x-4">
          {!battleResult ? (
            <button 
              onClick={startBattle} 
              disabled={battleInProgress}
              className="jjk-btn"
            >
              {battleInProgress ? t("battleInProgress") : t("beginBattle")}
            </button>
          ) : (
            <div className="flex flex-wrap justify-center gap-4">
              <button onClick={resetBattle} className="jjk-btn">
                {t("newBattle")}
              </button>
              <button 
                onClick={() => {
                  // In a real app, implement sharing functionality
                  alert('Funkcja udostępniania zostałaby tutaj zaimplementowana.');
                }} 
                className="jjk-btn-alt"
              >
                {t("shareResult")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Battle;
