
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useBattleStore } from '../store/battleStore';
import CharacterCard from './CharacterCard';
import BattleLogEntry from './BattleLogEntry';
import BattleResults from './BattleResults';
import DomainExpansionOverlay from './DomainExpansionOverlay';
import { Character } from '../types';
import { t } from "../utils/translation";

type Phase = 'idle' | 'countdown' | 'battle' | 'result';

const BATTLE_DURATION_MS = 30000;

// Pasek HP pojedynczej postaci
const HpBar = ({
  character,
  hp,
  align,
}: {
  character: Character;
  hp: number;
  align: 'left' | 'right';
}) => {
  const pct = Math.max(0, Math.min(100, hp));
  const color =
    pct > 50 ? 'from-green-400 to-green-500' :
    pct > 25 ? 'from-yellow-400 to-orange-500' :
               'from-red-500 to-red-700';

  return (
    <div className={`flex flex-col gap-1 w-full ${align === 'right' ? 'items-end' : 'items-start'}`}>
      <div className={`flex items-center gap-2 ${align === 'right' ? 'flex-row-reverse' : 'flex-row'}`}>
        <span className="font-bebas text-sm text-jjk-light tracking-wider">{character.name}</span>
        <span className="font-bebas text-lg text-jjk-cyan">{hp} HP</span>
      </div>
      <div className="w-full bg-jjk-dark/70 rounded-full h-4 border border-white/10 overflow-hidden">
        <div
          className={`h-4 rounded-full bg-gradient-to-r ${color} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const Battle = () => {
  const {
    selectedCharA,
    selectedCharB,
    battleResult,
    startBattle,
    resetBattle,
  } = useBattleStore();

  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState(3);
  const [visibleLogCount, setVisibleLogCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);
  const domainTriggeredAt = useRef<number>(-1);

  const [showDomainOverlay, setShowDomainOverlay] = useState(false);
  const [domainAttacker, setDomainAttacker] = useState<Character | null>(null);
  const [domainDefender, setDomainDefender] = useState<Character | null>(null);
  const [domainAttackerHp, setDomainAttackerHp] = useState(0);
  const [domainDefenderHp, setDomainDefenderHp] = useState(0);

  const handleDomainComplete = useCallback(() => {
    setShowDomainOverlay(false);
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [visibleLogCount]);

  const handleStartBattle = () => {
    startBattle();
    setPhase('countdown');
    setCountdown(3);
    setVisibleLogCount(0);
    setProgress(0);
    domainTriggeredAt.current = -1;
  };

  // Odliczanie 3 → 2 → 1
  useEffect(() => {
    if (phase !== 'countdown') return;
    const timer = setTimeout(() => {
      if (countdown > 1) {
        setCountdown(c => c - 1);
      } else {
        setPhase('battle');
        setVisibleLogCount(1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, countdown]);

  // Stopniowe ujawnianie wpisów + Domain overlay trigger
  useEffect(() => {
    if (phase !== 'battle' || !battleResult) return;
    const total = battleResult.log.length;
    if (visibleLogCount >= total) {
      setProgress(100);
      setPhase('result');
      return;
    }

    const currentEvent = battleResult.log[visibleLogCount];
    if (currentEvent?.type === 'domain_expansion' && domainTriggeredAt.current !== visibleLogCount) {
      const attacker = currentEvent.attackerId === selectedCharA?.id ? selectedCharA : selectedCharB;
      const defender = currentEvent.defenderId === selectedCharA?.id ? selectedCharA : selectedCharB;
      if (attacker && defender) {
        domainTriggeredAt.current = visibleLogCount;
        setDomainAttacker(attacker);
        setDomainDefender(defender);
        setDomainAttackerHp(currentEvent.attackerHpAfter);
        setDomainDefenderHp(currentEvent.defenderHpAfter);
        setShowDomainOverlay(true);
      }
    }

    const delay = showDomainOverlay ? 3200 : BATTLE_DURATION_MS / total;
    const timer = setTimeout(() => {
      setVisibleLogCount(c => c + 1);
      setProgress(Math.round((visibleLogCount / total) * 100));
    }, delay);
    return () => clearTimeout(timer);
  }, [phase, battleResult, visibleLogCount, selectedCharA, selectedCharB]);

  if (!selectedCharA || !selectedCharB) return null;

  const isResult   = phase === 'result';
  const isBattle   = phase === 'battle';
  const isCountdown = phase === 'countdown';
  const battleOngoing = isCountdown || isBattle;

  // Bieżące HP z snapshotu (index = visibleLogCount - 1)
  const snapshots   = battleResult?.hpSnapshots ?? [];
  const snapIndex   = Math.min(visibleLogCount - 1, snapshots.length - 1);
  const currentSnap = snapIndex >= 0 ? snapshots[snapIndex] : { hpA: 100, hpB: 100 };
  const showHpBars  = isBattle || isResult;

  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-center text-jjk-cyan mb-8">
        {isResult ? t("battleResults") : t("jujutsuShowdown")}
      </h2>

      <div className="relative">
        {/* Nakładka odliczania */}
        {isCountdown && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-sm rounded-lg">
            <span className="font-bebas text-8xl text-jjk-cyan animate-pulse">
              {countdown}
            </span>
          </div>
        )}

        {/* Paski HP */}
        {showHpBars && (
          <div className="flex flex-col md:flex-row gap-3 md:gap-10 mb-4">
            <div className="w-full md:w-2/5">
              <HpBar character={selectedCharA} hp={currentSnap.hpA} align="left" />
            </div>
            <div className="hidden md:flex w-20 items-center justify-center">
              <span className="font-bebas text-lg text-jjk-purple/50">HP</span>
            </div>
            <div className="w-full md:w-2/5">
              <HpBar character={selectedCharB} hp={currentSnap.hpB} align="right" />
            </div>
          </div>
        )}

        {/* Postacie */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-10 items-center justify-center mb-8">
          <div className={`w-full md:w-2/5 transition-all duration-500 ${isResult && battleResult?.winner.id !== selectedCharA.id ? 'opacity-70 scale-90' : ''}`}>
            <CharacterCard
              character={selectedCharA}
              isWinner={isResult && battleResult?.winner.id === selectedCharA.id}
            />
          </div>

          <div className="w-20 h-20 flex items-center justify-center">
            <div className="font-bebas text-4xl text-jjk-purple">{t("vs")}</div>
          </div>

          <div className={`w-full md:w-2/5 transition-all duration-500 ${isResult && battleResult?.winner.id !== selectedCharB.id ? 'opacity-70 scale-90' : ''}`}>
            <CharacterCard
              character={selectedCharB}
              isWinner={isResult && battleResult?.winner.id === selectedCharB.id}
            />
          </div>
        </div>

        {/* Pasek postępu walki */}
        {showHpBars && (
          <div className="mb-6">
            <div className="flex justify-between text-xs text-jjk-light/50 mb-1">
              <span>{t("battleInProgress")}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-jjk-dark/50 rounded-full h-3">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-jjk-cyan to-jjk-purple transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Dziennik pojedynku */}
        {showHpBars && battleResult && visibleLogCount > 0 && (
          <div ref={logRef} className="glass-card p-6 rounded-lg mb-8 max-h-60 overflow-y-auto">
            <h3 className="font-bebas text-2xl text-jjk-purple mb-4">{t("battleLog")}</h3>
            <div className="space-y-2">
              {battleResult.log.slice(0, visibleLogCount).map((event, index) => (
                <BattleLogEntry
                  key={index}
                  event={event}
                  isLatest={index === visibleLogCount - 1 && isBattle}
                />
              ))}
            </div>
          </div>
        )}

        {/* Przyciski */}
        <div className="flex justify-center mt-8 space-x-4">
          {phase === 'idle' && (
            <button onClick={handleStartBattle} className="jjk-btn">
              {t("beginBattle")}
            </button>
          )}
          {battleOngoing && (
            <button disabled className="jjk-btn opacity-50 cursor-not-allowed">
              {t("battleInProgress")}
            </button>
          )}
          {isResult && battleResult && (
            <BattleResults
              winner={battleResult.winner}
              loser={battleResult.loser}
              winnerHp={battleResult.winner.id === selectedCharA?.id ? currentSnap.hpA : currentSnap.hpB}
              stats={battleResult.stats}
              onNewBattle={() => {
                setPhase('idle');
                setVisibleLogCount(0);
                setProgress(0);
              }}
              onReset={resetBattle}
            />
          )}
        </div>
      </div>

      {/* Domain Expansion Overlay */}
      {showDomainOverlay && domainAttacker && domainDefender && (
        <DomainExpansionOverlay
          attacker={domainAttacker}
          defender={domainDefender}
          attackerHp={domainAttackerHp}
          defenderHp={domainDefenderHp}
          onComplete={handleDomainComplete}
        />
      )}
    </div>
  );
};

export default Battle;
