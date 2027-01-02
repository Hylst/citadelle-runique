import React, { useMemo } from 'react';
import { X, Map, Star, Coins, Sparkles, Lock, Trophy, Swords, Heart, Play } from 'lucide-react';
import { LevelConfig, PersistentProgress, DIFFICULTY_TIER_META } from '../types';
import { soundEngine } from '../utils/sound';

interface LevelSelectModalProps {
  isOpen: boolean;
  levels: LevelConfig[];
  progress: PersistentProgress;
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

// Estimate total enemies across all waves for a danger rating
function computeDangerScore(level: LevelConfig): number {
  let score = 0;
  for (const wave of level.waves) {
    for (const e of wave.enemies) {
      const weight = e.type === 'boss' ? 12 : e.type === 'golem' ? 6 : e.type === 'orc' ? 3 : e.type === 'wraith' ? 2.5 : 1;
      const hp = e.hpMultiplier || 1;
      score += e.count * weight * hp;
    }
  }
  return Math.round(score);
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  isOpen,
  levels,
  progress,
  onSelectLevel,
  onClose
}) => {
  const totalStars = useMemo(
    () => Object.values(progress.completedLevels).reduce((acc, curr) => acc + curr.stars, 0),
    [progress]
  );

  if (!isOpen) return null;

  const maxStars = levels.length * 3;
  const completedCount = Object.keys(progress.completedLevels).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fade-in select-none">
      <div role="dialog" aria-modal="true" aria-labelledby="level-select-title" className="relative w-full max-w-7xl max-h-[95vh] bg-slate-900 border-2 border-purple-500/60 rounded-2xl sm:rounded-3xl shadow-[0_0_60px_rgba(168,85,247,0.3)] text-slate-100 flex flex-col overflow-hidden">

        {/* Decorative ambient background glows */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative flex items-center justify-between gap-3 px-4 sm:px-6 md:px-8 py-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 sm:p-3 bg-purple-500/15 border-2 border-purple-500/40 rounded-2xl text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)] shrink-0">
              <Map className="w-5 h-5 sm:w-7 sm:h-7 animate-pulse" />
            </div>
            <div className="min-w-0">
              <h2 id="level-select-title" className="font-['Cinzel'] font-black text-base sm:text-xl md:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-purple-400 to-indigo-400 tracking-wider leading-tight">
                ROYAUMES TELLURIQUES
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-0.5 mt-1">
                <span className="text-[10px] sm:text-xs text-slate-400 font-medium">{completedCount}/{levels.length} conquis</span>
                <span className="text-purple-400 hidden sm:inline">•</span>
                <span className="text-[10px] sm:text-xs text-amber-400 font-bold flex items-center gap-1">
                  <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 inline" />
                  {totalStars}/{maxStars} ★
                </span>
                {/* Progress bar */}
                <div className="hidden md:block w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500" style={{ width: `${(totalStars / maxStars) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Fermer la sélection des royaumes"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-400 transition-all hover:bg-slate-700 hover:text-white sm:h-12 sm:w-12 sm:rounded-2xl cursor-pointer active:scale-95"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Level Cards Grid (scrollable) */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 md:px-8 py-4 sm:py-5" tabIndex={0} role="region" aria-label="Liste des royaumes">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 content-start">
            {levels.map((lvl) => {
              const isUnlocked = lvl.unlockedByDefault || progress.unlockedLevels.includes(lvl.id);
              const levelStats = progress.completedLevels[lvl.id] || { stars: 0, highScore: 0 };
              const tierMeta = DIFFICULTY_TIER_META[lvl.difficultyTier];
              const danger = computeDangerScore(lvl);
              const dangerPct = Math.min(100, (danger / 800) * 100);
              const dangerLabel = danger < 200 ? 'Faible' : danger < 400 ? 'Modéré' : danger < 600 ? 'Élevé' : danger < 900 ? 'Sévère' : 'Extrême';

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) {
                      soundEngine.playSelectLevel();
                      onSelectLevel(lvl.id);
                    } else {
                      soundEngine.playSell();
                    }
                  }}
                  className={`group relative flex flex-col text-left rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
                    isUnlocked
                      ? 'bg-gradient-to-br from-slate-950/95 to-slate-900 hover:from-purple-950/30 hover:to-slate-900 border-slate-800 hover:border-purple-500 hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] cursor-pointer hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-purple-400'
                      : 'bg-slate-950/60 border-slate-800/80 opacity-70 cursor-not-allowed'
                  }`}
                >
                  {/* Theme accent bar */}
                  <div className="h-1.5 shrink-0 opacity-90 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: lvl.palette.accent }} />

                  {/* Hover ambient tint */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" style={{ background: `radial-gradient(circle at 50% 0%, ${lvl.palette.accent}18, transparent 60%)` }} />

                  {/* Card content */}
                  <div className="relative flex flex-col gap-3 p-4 flex-1">
                    {/* Top row: emoji + name + status */}
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border shadow-inner"
                        style={{
                          backgroundColor: `${lvl.palette.accent}25`,
                          borderColor: `${lvl.palette.accent}60`
                        }}
                      >
                        {lvl.emoji}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-black text-slate-500 shrink-0">#{lvl.levelNumber}</span>
                          <span
                            className="text-[9px] font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded shrink-0"
                            style={{
                              backgroundColor: `${tierMeta.color}25`,
                              color: tierMeta.color
                            }}
                          >
                            {tierMeta.icon} {tierMeta.label}
                          </span>
                        </div>
                        <h3 className="font-['Cinzel'] font-black text-base sm:text-lg text-slate-100 group-hover:text-purple-300 transition-colors leading-tight mt-1 break-words">
                          {lvl.name}
                        </h3>
                      </div>

                      <div className="shrink-0">
                        {!isUnlocked ? (
                          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                            <Lock className="w-4 h-4 text-slate-500" />
                          </div>
                        ) : levelStats.stars > 0 ? (
                          <div className="px-2 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                            <span className="text-xs font-black text-amber-300">{levelStats.stars}</span>
                          </div>
                        ) : (
                          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                            <Sparkles className="w-4 h-4 text-slate-600" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Description (full, no truncation - allow wrapping) */}
                    <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                      {lvl.description}
                    </p>

                    {/* Stretch spacer pushes lower section to bottom for consistent alignment */}
                    <div className="flex-1" />

                    {/* Lower section: Stats & button */}
                    {isUnlocked ? (
                      <div className="flex flex-col gap-3 pt-3 border-t border-slate-800/80">
                        {/* Stars row */}
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Médailles</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  s <= levelStats.stars
                                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]'
                                    : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Mission specs */}
                        <div className="grid grid-cols-3 gap-2 text-center font-mono">
                          <div className="bg-slate-900/80 px-1 py-2 rounded-lg border border-slate-800 flex flex-col items-center gap-0.5" title="Or de départ">
                            <Coins className="w-4 h-4 text-amber-400" />
                            <span className="font-bold text-slate-100 text-xs">{lvl.initGold}</span>
                            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Or</span>
                          </div>
                          <div className="bg-slate-900/80 px-1 py-2 rounded-lg border border-slate-800 flex flex-col items-center gap-0.5" title="PV de la Citadelle">
                            <Heart className="w-4 h-4 text-emerald-400" />
                            <span className="font-bold text-slate-100 text-xs">{lvl.initCastleHp}</span>
                            <span className="text-[8px] text-slate-500 uppercase tracking-wider">PV</span>
                          </div>
                          <div className="bg-slate-900/80 px-1 py-2 rounded-lg border border-slate-800 flex flex-col items-center gap-0.5" title="Nombre d'ondes">
                            <Sparkles className="w-4 h-4 text-cyan-400" />
                            <span className="font-bold text-slate-100 text-xs">{lvl.waves.length}</span>
                            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Ondes</span>
                          </div>
                        </div>

                        {/* Danger meter */}
                        <div className="flex items-center gap-2" title={`Danger : ${dangerLabel}`}>
                          <Swords className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500" style={{
                              width: `${dangerPct}%`,
                              background: 'linear-gradient(to right, #f59e0b, #ef4444)'
                            }} />
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">{dangerLabel}</span>
                        </div>

                        {/* Launch Button */}
                        <div className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 group-hover:from-purple-500 group-hover:to-purple-600 text-white font-['Cinzel'] font-bold text-sm rounded-xl transition-all shadow-[0_0_15px_rgba(168,85,247,0.4)] group-hover:shadow-[0_0_25px_rgba(168,85,247,0.7)] flex items-center justify-center gap-2 mt-1">
                          <Play className="w-4 h-4 fill-white" />
                          <span>{levelStats.stars > 0 ? 'Rejouer ce royaume' : 'Infiltrer le royaume'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 pt-3 border-t border-slate-800/80 py-3">
                        <Lock className="w-5 h-5 text-slate-600" />
                        <span className="text-center text-[11px] text-slate-500 font-medium">
                          Terminez le royaume précédent pour débloquer
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="relative shrink-0 px-4 sm:px-6 md:px-8 py-3 border-t border-slate-800 bg-slate-950/40 text-center text-[10px] sm:text-xs text-slate-400 font-medium flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>🎮 {levels.length} Royaumes • Débloqués via vos victoires</span>
          <span className="text-purple-400 hidden sm:inline">•</span>
          <span>Créateur : <strong className="text-amber-400 font-bold">Hylst - Geoffroy</strong> avec l&apos;aide d&apos;une IA</span>
          <span className="text-amber-400/90">Graphismes générés par IA</span>
        </div>
      </div>
    </div>
  );
};
