
import React, { useState, useEffect } from "react";
import { useBattleStore } from "../store/battleStore";
import CharacterSelection from "../components/CharacterSelection";
import Battle from "../components/Battle";
import { useToast } from "@/components/ui/use-toast";
import { t } from "../utils/translation";

const Index = () => {
  const { toast } = useToast();
  const [showIntro, setShowIntro] = useState(true);
  const { selectedCharA, selectedCharB, battleResult, resetBattle } = useBattleStore();
  
  useEffect(() => {
    toast({
      title: t("welcome"),
      description: t("welcomeDescription"),
      duration: 5000,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Determine which view to show
  const showBattle = selectedCharA && selectedCharB;
  
  return (
    <div className="min-h-screen bg-jjk-bg bg-gradient-jjk p-4">
      {showIntro ? (
        <IntroScreen onStart={() => setShowIntro(false)} />
      ) : (
        <>
          {/* Logo header */}
          <header className="max-w-6xl mx-auto pt-4 pb-8">
            <div className="flex justify-between items-center">
              <h1 className="font-bebas text-3xl md:text-4xl text-jjk-cyan tracking-wider">
                {t("appTitle")}
              </h1>
              {showBattle && (
                <button 
                  onClick={resetBattle}
                  className="text-sm text-jjk-cyan/70 hover:text-jjk-cyan underline"
                >
                  {t("backToSelection")}
                </button>
              )}
            </div>
          </header>
          
          {/* Main content */}
          <main className="max-w-6xl mx-auto">
            {showBattle ? <Battle /> : <CharacterSelection />}
          </main>
          
          {/* Footer */}
          <footer className="max-w-6xl mx-auto mt-16 pt-6 border-t border-jjk-dark">
            <p className="text-xs text-center text-jjk-light/50">
              {t("madeWith")}
            </p>
          </footer>
        </>
      )}
    </div>
  );
};

// Intro screen component
const IntroScreen = ({ onStart }: { onStart: () => void }) => {
  return (
    <div className="h-screen flex flex-col items-center justify-center px-4">
      <div className="glass-card max-w-md p-8 rounded-lg text-center">
        <h1 className="font-bebas text-5xl md:text-6xl text-jjk-cyan mb-4 tracking-wider animate-pulse">
          {t("appTitle")}
        </h1>
        <p className="text-jjk-light/80 mb-8">
          {t("introDescription")}
        </p>
        <button 
          onClick={onStart} 
          className="jjk-btn animate-float"
        >
          {t("drawFirstCard")}
        </button>
      </div>
      
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-20 w-32 h-32 rounded-full bg-jjk-cyan/10 blur-xl"></div>
        <div className="absolute bottom-40 right-10 w-40 h-40 rounded-full bg-jjk-purple/10 blur-xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-gradient-to-tr from-jjk-cyan/5 to-jjk-purple/5 blur-3xl"></div>
      </div>
    </div>
  );
};

export default Index;
