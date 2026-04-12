import React from 'react';
import { BattleEvent } from '../types';

const eventStyles: Record<string, { border: string; bg: string; label: string | null }> = {
  normal_attack: {
    border: 'border-l-[#333]',
    bg: 'bg-white/[0.03]',
    label: null,
  },
  special_attack: {
    border: 'border-l-jjk-cyan',
    bg: 'bg-jjk-cyan/[0.06]',
    label: '⚡ SPECJALNY ATAK',
  },
  counter_attack: {
    border: 'border-l-[#ff6b35]',
    bg: 'bg-[#ff6b35]/[0.06]',
    label: '↩ COUNTER-ATAK',
  },
  cursed_technique: {
    border: 'border-l-jjk-purple',
    bg: 'bg-jjk-purple/[0.06]',
    label: '✦ TECHNIKA PRZEKLEŃSTWA',
  },
  domain_expansion: {
    border: 'border-[#8b00ff]',
    bg: 'bg-[#8b00ff]/[0.12]',
    label: '✦ ✦ ✦ DOMAIN EXPANSION ✦ ✦ ✦',
  },
};

interface BattleLogEntryProps {
  event: BattleEvent;
  isLatest: boolean;
}

const BattleLogEntry: React.FC<BattleLogEntryProps> = ({ event, isLatest }) => {
  const style = eventStyles[event.type] ?? eventStyles.normal_attack;
  const isDomain = event.type === 'domain_expansion';

  return (
    <div
      className={`
        px-3 py-2 rounded-r transition-all duration-300
        ${isDomain ? `border ${style.border} ${style.bg} rounded-l` : `border-l-[3px] ${style.border} ${style.bg}`}
        ${isLatest ? 'animate-pulse' : ''}
      `}
    >
      {style.label && (
        <div
          className={`text-[9px] tracking-[2px] mb-1 font-semibold ${
            isDomain ? 'text-[#c77dff] tracking-[4px]' :
            event.type === 'special_attack' ? 'text-jjk-cyan' :
            event.type === 'counter_attack' ? 'text-[#ff8c5a]' :
            'text-jjk-purple'
          }`}
        >
          {style.label}
        </div>
      )}
      <p className={`text-sm leading-relaxed ${
        isDomain ? 'text-[#e0d0ff]' :
        event.type === 'special_attack' ? 'text-[#e0f8ff]' :
        event.type === 'counter_attack' ? 'text-[#ffe0d0]' :
        event.type === 'cursed_technique' ? 'text-[#f0e0ff]' :
        'text-jjk-light/90'
      }`}>
        {event.text}
      </p>
    </div>
  );
};

export default BattleLogEntry;
