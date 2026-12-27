import React from 'react';
import { Shield, Coins, Zap, Trophy, Skull, RotateCcw, Play, Map, Star } from 'lucide-react';
import { GameStats } from '../types';
import { soundEngine } from '../utils/sound';

interface GameOverModalProps {
  isOpen: boolean;
  isVictory: boolean;
  levelName: string;
  stats: GameStats;
  earnedStars: number;
  onRestart: () => void;
  onNextLevel?: () => void;
  onOpenLevelSelect: () => void;
  onContinueEndless?: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  isVictory,
  levelName,
  stats,
  earnedStars,
  onRestart,
  onNextLevel,
  onOpenLevelSelect,
  onContinueEndless
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in select-none">
      <div className={`relative w-full max-w-xl max-h-[94vh] overflow-y-auto bg-slate-900 border-2 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(0,0,0,0.95)] text-slate-100 flex flex-col items-center gap-5 sm:gap-6 text-center ${
        isVictory ? 'border-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.3)]' : 'border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.3)]'
      }`}>
        {/* Decorative ambient glows */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl pointer-events-none ${isVictory ? 'bg-amber-600/15' : 'bg-red-600/15'}`} />
        
        {/* Emblem */}
        <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex items-center justify-center border-2 shadow-2xl ${
          isVictory 
            ? 'bg-gradient-to-br from-amber-500/25 to-yellow-600/25 border-amber-400 text-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.5)] animate-bounce' 
            : 'bg-gradient-to-br from-red-950/50 to-rose-900/50 border-red-500 text-red-500 shadow-[0_0_35px_rgba(239,68,68,0.5)] animate-pulse'
        }`}>
          {isVictory ? <Trophy className="w-10 h-10 sm:w-12 sm:h-12" /> : <Skull className="w-10 h-10 sm:w-12 sm:h-12" />}
        </div>

        {/* Title */}
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-slate-400 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700 inline-block mb-2 font-bold">
            Royaume : {levelName}
          </span>
          <h2 className={`font-['Cinzel'] font-black text-2xl sm:text-4xl tracking-wider ${
            isVictory ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500' : 'text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-600'
          }`}>
            {isVictory ? 'VICTOIRE LÉGENDAIRE' : 'LA CITADELLE EST TOMBÉE'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 font-medium max-w-md mx-auto leading-relaxed">
            {isVictory 
              ? 'Vous avez triomphé de toutes les ondes et purifié la corruption magique de ce territoire !' 
              : 'Les hordes géométriques du chaos ont submergé vos structures de défense. L\'énergie tellurique s\'est éteinte.'}
          </p>
        </div>

        {/* Stars Celebration Badge */}
        {isVictory && (
          <div className="flex flex-col items-center gap-2 bg-gradient-to-r from-amber-500/15 via-yellow-500/15 to-amber-500/15 border-2 border-amber-500/40 p-4 rounded-2xl w-full shadow-inner animate-pulse">
            <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-widest">
              Récompense de Transcendance
            </span>
            <div className="flex items-center justify-center gap-3">
              {[1, 2, 3].map((s) => (
                <div key={s} className="relative">
                  <Star 
                    className={`w-8 h-8 sm:w-10 sm:h-10 transition-transform ${
                      s <= earnedStars ? 'fill-amber-400 text-amber-300 scale-110 drop-shadow-[0_0_12px_rgba(245,158,11,0.9)]' : 'text-slate-700 scale-90'
                    }`} 
                  />
                  {s <= earnedStars && <div className="absolute inset-0 bg-amber-400/20 rounded-full blur-md animate-ping" />}
                </div>
              ))}
            </div>
            <span className="text-xs font-bold text-slate-200 mt-1">
              {earnedStars === 3 ? 'Citadelle Intacte (+80% HP) - Note Maximale !' : earnedStars === 2 ? 'Belle Défense (+40% HP)' : 'Victoire sur le fil'}
            </span>
          </div>
        )}

        {/* Performance Breakdown */}
        <div className="w-full bg-slate-950/90 p-4 sm:p-5 rounded-2xl border border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
          <StatBox label="Ondes Éliminées" value={`${stats.wavesCompleted}`} icon={<Shield className="w-4 h-4 text-purple-400" />} />
          <StatBox label="Monstres Vaincus" value={stats.enemiesDefeated.toLocaleString()} icon={<Skull className="w-4 h-4 text-red-400" />} />
          <StatBox label="Or Accumulé" value={stats.goldEarned.toLocaleString()} icon={<Coins className="w-4 h-4 text-amber-400" />} />
          <StatBox label="Tours Bâties" value={`${stats.towersBuilt}`} icon={<Zap className="w-4 h-4 text-cyan-400" />} />
          <StatBox label="Sorts Invocations" value={`${stats.spellsCast}`} icon={<Zap className="w-4 h-4 text-amber-400" />} />
          <StatBox label="Dégâts Totaux" value={Math.floor(stats.totalDamageDealt).toLocaleString()} icon={<Zap className="w-4 h-4 text-emerald-400" />} />
        </div>

        {/* Buttons Action Area */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-1">
          
          <button
            onClick={() => {
              soundEngine.playClick();
              onRestart();
            }}
            className="flex-1 min-w-[160px] flex items-center justify-center gap-2 py-3.5 px-4 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-500 rounded-2xl font-['Cinzel'] font-bold text-slate-200 hover:text-white transition-all active:scale-95 cursor-pointer text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Recommencer</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onOpenLevelSelect();
            }}
            className="flex-1 min-w-[160px] flex items-center justify-center gap-2 py-3.5 px-4 bg-purple-950/80 hover:bg-purple-900 border border-purple-500/50 hover:border-purple-400 text-purple-200 hover:text-white rounded-2xl font-['Cinzel'] font-bold transition-all active:scale-95 cursor-pointer text-sm shadow-sm"
          >
            <Map className="w-4 h-4 text-purple-400" />
            <span>Royaumes</span>
          </button>

          {isVictory && onNextLevel && (
            <button
              onClick={() => {
                soundEngine.playClick();
                onNextLevel();
              }}
              className="w-full sm:w-auto flex-2 min-w-[200px] flex items-center justify-center gap-2 py-3.5 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 rounded-2xl font-['Cinzel'] font-black shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_25px_rgba(16,185,129,0.7)] transition-all active:scale-95 cursor-pointer text-sm"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Campagne Suivante</span>
            </button>
          )}

          {isVictory && onContinueEndless && (
            <button
              onClick={() => {
                soundEngine.playClick();
                onContinueEndless();
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 rounded-2xl font-['Cinzel'] font-black shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all active:scale-95 cursor-pointer text-sm mt-1"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Poursuivre en Mode Survie Ultime</span>
            </button>
          )}

        </div>

        {/* Footer Credit */}
        <div className="pt-2 text-xs text-slate-500 font-mono">
          Créateur de l&apos;application : <strong className="text-amber-400">Hylst - Geoffroy</strong> avec l&apos;aide d&apos;une IA. Graphismes générés par IA.
        </div>

      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string; icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center shadow-inner">
    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
      {icon}
      <span>{label}</span>
    </div>
    <span className="text-base sm:text-lg font-black text-slate-200">{value}</span>
  </div>
);
