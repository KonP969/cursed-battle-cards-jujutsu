import React, { useEffect, useState } from 'react';
import { Character } from '../types';

interface DomainExpansionOverlayProps {
  attacker: Character;
  defender: Character;
  attackerHp: number;
  defenderHp: number;
  onComplete: () => void;
}

const DomainExpansionOverlay: React.FC<DomainExpansionOverlayProps> = ({
  attacker,
  defender,
  attackerHp,
  defenderHp,
  onComplete,
}) => {
  const [shaking, setShaking] = useState(true);

  useEffect(() => {
    const shakeTimer = setTimeout(() => setShaking(false), 600);
    const hideTimer = setTimeout(onComplete, 3000);
    return () => {
      clearTimeout(shakeTimer);
      clearTimeout(hideTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${shaking ? 'animate-domain-shake' : ''}`}
      style={{ animation: shaking ? undefined : 'domain-fade-in 0.5s ease-out' }}
    >
      {/* Background */}
      <div className="absolute inset-0 bg-black/95" />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, #1a0030 0%, #000 70%)',
          opacity: 0.95,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(139,0,255,0.05) 40px, rgba(139,0,255,0.05) 41px)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-6 flex flex-col gap-5">
        {/* Domain header */}
        <div className="text-center border border-[#8b00ff] px-4 py-3 bg-[#8b00ff]/10">
          <div
            className="text-[#c77dff] text-[10px] font-bebas"
            style={{ letterSpacing: '4px', animation: 'domain-text-reveal 0.8s ease-out' }}
          >
            {attacker.domainName?.toUpperCase() ?? 'DOMAIN'}
          </div>
          <div
            className="text-white text-2xl font-bebas"
            style={{ letterSpacing: '3px', animation: 'domain-text-reveal 1s ease-out 0.2s both' }}
          >
            DOMAIN EXPANSION
          </div>
        </div>

        {/* VS display */}
        <div className="flex justify-between items-center px-2">
          {/* Attacker */}
          <div className="text-center">
            <div
              className="w-14 h-14 rounded-full bg-gradient-to-br from-[#c77dff] to-[#8b00ff] flex items-center justify-center border-2 border-[#c77dff] mx-auto mb-1"
              style={{ boxShadow: '0 0 20px #8b00ff' }}
            >
              <span className="text-white text-xs font-bold">{attacker.name[0]}</span>
            </div>
            <div className="text-[#c77dff] text-[10px]">{attacker.name}</div>
            <div className={`text-[9px] ${attackerHp > 25 ? 'text-[#22ff88]' : 'text-[#ff6b6b]'}`}>
              HP: {attackerHp}%
            </div>
          </div>

          <div className="text-[#8b00ff] text-2xl font-bebas" style={{ textShadow: '0 0 20px #8b00ff' }}>
            VS
          </div>

          {/* Defender */}
          <div className="text-center">
            <div
              className="w-14 h-14 rounded-full bg-gradient-to-br from-[#ff6b6b] to-[#8b0000] flex items-center justify-center border-2 border-[#ff6b6b] mx-auto mb-1"
              style={{ boxShadow: '0 0 20px #ff0000' }}
            >
              <span className="text-white text-xs font-bold">{defender.name[0]}</span>
            </div>
            <div className="text-[#ff9999] text-[10px]">{defender.name}</div>
            <div className={`text-[9px] ${defenderHp > 25 ? 'text-[#22ff88]' : 'text-[#ff6b6b]'}`}>
              HP: {defenderHp}%
            </div>
          </div>
        </div>

        {/* Narration */}
        <div className="bg-[#8b00ff]/15 border-l-[3px] border-r border-[#8b00ff]/30 border-l-[#8b00ff] px-3 py-2">
          <div className="text-[#c77dff] text-[9px] tracking-[2px] mb-1">✦ DOMAIN EXPANSION ✦</div>
          <div className="text-[#e0d0ff] text-[11px] leading-relaxed">
            {attacker.name} otwiera {attacker.domainName ?? "Domenę"}. Przestrzeń kruszy się wokół {defender.name} — zbyt wiele energii by przetrwać.
          </div>
        </div>

        {/* Effect indicator */}
        <div className="text-center text-[#8b00ff]/60 text-[9px] tracking-[3px]">
          [ EKRAN TRZĘSIE SIĘ · DOMENA AKTYWNA ]
        </div>
      </div>
    </div>
  );
};

export default DomainExpansionOverlay;
