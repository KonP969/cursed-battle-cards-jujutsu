import React from 'react';
import { Character, BattleStats } from '../types';
import { t } from '../utils/translation';
import { toast } from 'sonner';

interface BattleResultsProps {
  winner: Character;
  loser: Character;
  winnerHp: number;
  stats: BattleStats;
  onNewBattle: () => void;
  onReset: () => void;
}

const BattleResults: React.FC<BattleResultsProps> = ({
  winner,
  loser,
  winnerHp,
  stats,
  onNewBattle,
  onReset,
}) => {
  const handleShare = async () => {
    const shareText = `${winner.name} pokonał ${loser.name} w ${stats.rounds} rundach${stats.domainClash ? ' z Domain Expansion Clash' : ''}! #JJKBattle #CursedBattleCards`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'JJK Battle Result', text: shareText });
      } catch {
        // User cancelled share — do nothing
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast(t('copiedToClipboard'));
    }
  };

  return (
    <div className="w-full max-w-[340px] mx-auto relative">
      {/* Particle effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[
          { size: 4, color: '#ffd700', top: '5%', left: '10%', delay: '0s' },
          { size: 3, color: '#c77dff', top: '15%', left: '88%', delay: '1s' },
          { size: 2, color: '#3bf5ff', top: '50%', left: '3%', delay: '2s' },
          { size: 3, color: '#ffd700', top: '8%', left: '65%', delay: '0.5s' },
          { size: 2, color: '#c77dff', top: '85%', left: '25%', delay: '1.5s' },
          { size: 4, color: '#ffd700', top: '40%', left: '92%', delay: '3s' },
        ].map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              background: p.color,
              top: p.top,
              left: p.left,
              boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
              animation: `particle-float 4s ease-in-out ${p.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Victory header */}
      <div className="text-center mb-4 relative">
        <div className="text-gray-500 text-[9px] tracking-[5px] mb-1.5">✦ {t('victory')} ✦</div>
        <div
          className="text-[26px] font-bebas leading-none tracking-[3px]"
          style={{
            background: 'linear-gradient(135deg, #ffd700, #ff8800)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {winner.name.toUpperCase()}
        </div>
        <div className="text-gray-500 text-[9px] tracking-[2px] mt-0.5">
          CZAROWNIK KLASY {winner.grade === 'Special' ? 'SPECJALNEJ' : winner.grade}
        </div>
      </div>

      {/* Winner card */}
      <div className="flex justify-center mb-3 relative">
        <div
          className="w-[90px] h-[116px] rounded-lg flex flex-col items-center justify-center gap-1.5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #1a0050, #2d0090)',
            border: '2px solid #ffd700',
            boxShadow: '0 0 40px rgba(255,215,0,0.3), 0 0 80px rgba(199,125,255,0.1)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at top, rgba(255,215,0,0.1), transparent 60%)' }}
          />
          <img
            src={winner.imageUrl}
            alt={winner.name}
            className="w-12 h-12 rounded-full object-cover relative z-10 border border-[#ffd700]/50"
            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
          />
          <span className="text-[#ffd700] text-[10px] font-bold tracking-wider relative z-10">
            {winner.name.split(' ')[0].toUpperCase()}
          </span>
          <span
            className="text-[#ffd700] text-[8px] px-2 py-0.5 rounded-full relative z-10"
            style={{ background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.3)' }}
          >
            {t('winnerLabel')}
          </span>
        </div>
      </div>

      {/* Winner HP */}
      <div className="text-center mb-4">
        <span className="text-[#22ff88] text-xs font-bold">{t('hpRemaining')}: {winnerHp} ♥</span>
      </div>

      {/* Loser row */}
      <div
        className="flex items-center gap-2.5 rounded-lg p-2.5 mb-4"
        style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.06)',
          opacity: 0.45,
          filter: 'grayscale(50%)',
        }}
      >
        <img
          src={loser.imageUrl}
          alt={loser.name}
          className="w-10 h-10 rounded-md object-cover border border-gray-700 flex-shrink-0"
          style={{ filter: 'grayscale(80%)' }}
          onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
        />
        <div className="flex-1 min-w-0">
          <div className="text-gray-500 text-[10px] mb-1">{loser.name} — {t('defeated')}</div>
          <div className="h-1 bg-[#1a1a2e] rounded-full overflow-hidden mb-0.5">
            <div className="h-full w-0 bg-red-500 rounded-full" />
          </div>
          <div className="text-red-500 text-[9px]">HP: 0</div>
        </div>
      </div>

      {/* Divider */}
      <div className="relative border-t border-white/[0.07] mb-3">
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-jjk-bg px-2 text-gray-600 text-[9px] tracking-[2px]">
          {t('battleStats')}
        </span>
      </div>

      {/* Stats grid 2x2 */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-jjk-cyan/5 border border-jjk-cyan/15 rounded-md p-2 text-center">
          <div className="text-gray-500 text-[9px] mb-0.5">{t('rounds')}</div>
          <div className="text-jjk-cyan text-lg font-bold">{stats.rounds}</div>
        </div>
        <div className="bg-jjk-purple/5 border border-jjk-purple/15 rounded-md p-2 text-center">
          <div className="text-gray-500 text-[9px] mb-0.5">{t('domainClash')}</div>
          <div className="text-jjk-purple text-lg font-bold">{stats.domainClash ? '1×' : '—'}</div>
        </div>
        <div className="bg-orange-500/5 border border-orange-500/15 rounded-md p-2 text-center">
          <div className="text-gray-500 text-[9px] mb-0.5">{t('maxDamage')}</div>
          <div className="text-orange-400 text-lg font-bold">{stats.maxDamage}</div>
        </div>
        <div className="bg-yellow-500/5 border border-yellow-500/15 rounded-md p-2 text-center">
          <div className="text-gray-500 text-[9px] mb-0.5">{t('specialAttacks')}</div>
          <div className="text-yellow-400 text-lg font-bold">{stats.specialAttacksTotal}</div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-2">
        <button onClick={onReset} className="flex-1 py-2.5 rounded-md text-jjk-purple text-[11px] border border-jjk-purple/30 bg-jjk-purple/10 hover:bg-jjk-purple/20 transition-colors">
          {t('selectFightersBtn')}
        </button>
        <button onClick={onNewBattle} className="flex-1 py-2.5 rounded-md text-[#ffd700] text-[11px] border border-[#ffd700]/25 bg-[#ffd700]/10 hover:bg-[#ffd700]/20 transition-colors">
          {t('fightAgain')}
        </button>
      </div>
      <button onClick={handleShare} className="w-full py-2.5 rounded-md text-gray-400 text-[11px] border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] transition-colors">
        {t('shareResultBtn')}
      </button>
    </div>
  );
};

export default BattleResults;
