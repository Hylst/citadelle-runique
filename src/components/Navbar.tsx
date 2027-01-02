import React, { useState } from 'react';
import { Shield, Coins, Zap, Play, FastForward, Pause, Volume2, VolumeX, BookOpen, RotateCcw, Maximize, Map, Music, Settings as SettingsIcon, ChevronDown } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface NavbarProps {
  levelName: string;
  levelSubtitle: string;
  castleHp: number;
  maxCastleHp: number;
  gold: number;
  mana: number;
  maxMana: number;
  currentWaveNumber: number;
  maxWaveNumber: number;
  gameSpeed: number;
  isPaused: boolean;
  onSpeedChange: (speed: number) => void;
  onTogglePause: () => void;
  onStartNextWave: () => void;
  isWaveActive: boolean;
  onOpenEncyclopedia: () => void;
  onOpenLevelSelect: () => void;
  onOpenSettings: () => void;
  onResetGame: () => void;
  autoWave: boolean;
  onToggleAutoWave: () => void;
  difficultyLabel: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  levelName,
  levelSubtitle,
  castleHp,
  maxCastleHp,
  gold,
  mana,
  maxMana,
  currentWaveNumber,
  maxWaveNumber,
  gameSpeed,
  isPaused,
  onSpeedChange,
  onTogglePause,
  onStartNextWave,
  isWaveActive,
  onOpenEncyclopedia,
  onOpenLevelSelect,
  onOpenSettings,
  onResetGame,
  autoWave,
  onToggleAutoWave,
  difficultyLabel
}) => {
  const [muted, setMuted] = useState(soundEngine.muted);
  const [musicMuted, setMusicMuted] = useState(soundEngine.musicMuted);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [moreMenu, setMoreMenu] = useState(false);

  const toggleSound = () => setMuted(soundEngine.toggleSoundMute());
  const toggleMusic = () => setMusicMuted(soundEngine.toggleMusicMute());

  const toggleFullscreen = () => {
    soundEngine.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const hpPercent = Math.max(0, (castleHp / maxCastleHp) * 100);
  const manaPercent = Math.min(100, Math.max(0, (mana / maxMana) * 100));
  const diffColor = difficultyLabel === 'Légende' ? 'text-red-300 bg-red-950/40 border-red-500/50'
    : difficultyLabel === 'Chevalier' ? 'text-amber-300 bg-amber-950/40 border-amber-500/50'
    : 'text-emerald-300 bg-emerald-950/40 border-emerald-500/50';

  return (
    <header className="relative z-50 bg-slate-900/95 backdrop-blur-md border-b border-amber-500/30 px-2 py-2 sm:px-4 sm:py-2.5 shadow-[0_4px_30px_rgba(0,0,0,0.8)] select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        
        {/* === LEFT: Branding === */}
        <div className="flex items-center gap-2 sm:gap-3 order-1">
          <div className="relative flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-purple-600/25 border-2 border-amber-400/60 rounded-2xl shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0">
            <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-amber-400 to-yellow-600 [clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)] flex items-center justify-center shadow-lg">
              <span className="font-['Cinzel'] font-black text-slate-950 text-[10px] sm:text-xs">CR</span>
            </div>
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="font-['Cinzel'] font-black text-sm sm:text-lg text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 tracking-wider leading-tight whitespace-nowrap">
              CITADELLE RUNIQUE
            </h1>
            <span className="text-[9px] sm:text-[10px] text-cyan-300 font-medium truncate">
              <strong className="text-amber-400">Hylst - Geoffroy</strong> <span className="hidden sm:inline text-slate-400">• {levelName}</span>
            </span>
          </div>
        </div>

        {/* === CENTER: Resources HUD === */}
        <div className="flex items-center gap-1.5 sm:gap-3 bg-slate-950/90 border border-slate-800/90 rounded-2xl px-2 py-1.5 sm:px-3 shadow-inner order-3 sm:order-2 w-full sm:w-auto justify-around">
          {/* Castle Life */}
          <div className="flex items-center gap-1.5" title="Points de Vie de la Citadelle">
            <div className="relative shrink-0">
              <Shield className={`w-4 h-4 ${castleHp <= 15 ? 'text-red-500 animate-pulse' : 'text-emerald-400'}`} />
              {castleHp <= 15 && <div className="absolute inset-0 bg-red-500/30 rounded-full blur-sm animate-ping" />}
            </div>
            <div className="flex flex-col min-w-[48px]">
              <span className="text-[9px] text-slate-300 font-mono font-bold leading-none">{castleHp}/{maxCastleHp}</span>
              <div className="w-12 sm:w-20 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-0.5">
                <div className={`h-full transition-all duration-300 ${castleHp <= 15 ? 'bg-gradient-to-r from-red-600 to-rose-400' : 'bg-gradient-to-r from-emerald-600 to-emerald-400'}`} style={{ width: `${hpPercent}%` }} />
              </div>
            </div>
          </div>

          <div className="h-5 w-[1px] bg-slate-800" />

          {/* Gold */}
          <div className="flex items-center gap-1.5" title="Or (construire et améliorer)">
            <div className="p-0.5 sm:p-1 bg-amber-500/10 border border-amber-500/25 rounded-lg shrink-0">
              <Coins className="w-4 h-4 text-amber-400" />
            </div>
            <span className="font-mono font-black text-sm text-amber-300 tracking-tight">
              {gold.toLocaleString()}
            </span>
          </div>

          <div className="h-5 w-[1px] bg-slate-800" />

          {/* Mana */}
          <div className="flex items-center gap-1.5" title="Mana (incanter les sorts)">
            <div className="p-0.5 sm:p-1 bg-cyan-500/10 border border-cyan-500/25 rounded-lg shrink-0">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
            <div className="flex flex-col min-w-[44px]">
              <span className="text-[9px] text-cyan-200 font-mono font-bold leading-none">{Math.floor(mana)}/{maxMana}</span>
              <div className="w-12 sm:w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-0.5">
                <div className="h-full bg-gradient-to-r from-cyan-600 to-cyan-300 transition-all duration-200" style={{ width: `${manaPercent}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* === RIGHT: Controls === */}
        <div className="flex items-center gap-1.5 sm:gap-2 order-2 sm:order-3 ml-auto">
          {/* Wave Button */}
          {!isWaveActive ? (
            <button
              onClick={() => { soundEngine.playClick(); onStartNextWave(); }}
              aria-label={`Lancer l'onde ${currentWaveNumber}`}
              className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2.5 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all active:scale-95 cursor-pointer"
            >
              <div className="w-2 h-2 rounded-full bg-amber-100 animate-ping absolute -top-0.5 -right-0.5" />
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span className="font-['Cinzel'] font-black text-xs tracking-wide hidden sm:inline">Onde {currentWaveNumber}</span>
            </button>
          ) : (
            <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 bg-purple-950/60 border-2 border-purple-500/60 rounded-xl flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="font-mono font-bold text-xs text-purple-200">{currentWaveNumber <= maxWaveNumber ? `${currentWaveNumber}/${maxWaveNumber}` : `∞#${currentWaveNumber}`}</span>
            </div>
          )}

          {/* Speed controls (desktop) */}
          <div className="hidden md:flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5 gap-0.5">
            <button onClick={() => { soundEngine.playClick(); onTogglePause(); }} aria-label={isPaused ? 'Reprendre' : 'Mettre en pause'} className={`flex h-11 w-11 items-center justify-center rounded-lg transition-all cursor-pointer ${isPaused ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'}`} title={isPaused ? 'Reprendre' : 'Pause'}>
              <Pause className="w-4 h-4" />
            </button>
            {[1, 2, 4].map((spd) => (
              <button key={spd} onClick={() => { soundEngine.playClick(); onSpeedChange(spd); }} className={`flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-xs font-black transition-all cursor-pointer font-mono ${!isPaused && gameSpeed === spd ? (spd === 4 ? 'bg-amber-500/25 border border-amber-400/60 text-amber-300' : 'bg-cyan-500/25 border border-cyan-400/60 text-cyan-300') : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-transparent'}`} title={`Vitesse ${spd}x`}>
                {spd === 4 && <FastForward className="w-3 h-3" />}{spd}x
              </button>
            ))}
          </div>

          {/* Pause button (mobile only) */}
          <button onClick={() => { soundEngine.playClick(); onTogglePause(); }} aria-label={isPaused ? 'Reprendre' : 'Mettre en pause'} className={`md:hidden flex h-11 w-11 items-center justify-center p-0 rounded-xl border transition-all cursor-pointer ${isPaused ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-950 border-slate-800 text-slate-300'}`} title={isPaused ? 'Reprendre' : 'Pause'}>
            <Pause className="w-4 h-4" />
          </button>

          {/* Essential quick buttons */}
          <button onClick={() => { soundEngine.playClick(); onOpenLevelSelect(); }} aria-label="Sélection des royaumes" className="flex h-11 w-11 items-center justify-center p-0 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-purple-300 hover:text-white rounded-xl transition-all cursor-pointer" title="Sélection des Royaumes">
            <Map className="w-4 h-4" />
          </button>

          {/* "More" dropdown menu for secondary controls */}
          <div className="relative">
            <button onClick={() => { soundEngine.playClick(); setMoreMenu(v => !v); }} aria-label="Plus d'options" aria-expanded={moreMenu} className={`flex h-11 w-11 items-center justify-center p-0 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl transition-all cursor-pointer ${moreMenu ? 'text-cyan-400 rotate-180' : 'text-slate-300'}`} title="Plus d'options">
              <ChevronDown className="w-4 h-4 transition-transform" />
            </button>

            {moreMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMoreMenu(false)} />
                <div className="absolute right-0 top-full mt-2 z-50 w-56 bg-slate-900 border-2 border-slate-700 rounded-2xl p-2 shadow-2xl flex flex-col gap-1 animate-fade-in">
                  <div className={`flex items-center justify-center px-3 py-1.5 rounded-lg border text-[10px] font-['Cinzel'] font-bold uppercase tracking-wider ${diffColor}`} title={`Difficulté : ${difficultyLabel}`}>
                    ⚔️ Difficulté : {difficultyLabel}
                  </div>
                  <div className="h-[1px] bg-slate-800 my-1" />
                  <MenuBtn icon={<SettingsIcon className="w-4 h-4" />} label="Paramètres" onClick={() => { onOpenSettings(); setMoreMenu(false); }} />
                  <MenuBtn icon={<BookOpen className="w-4 h-4 text-amber-300" />} label="Encyclopédie" onClick={() => { onOpenEncyclopedia(); setMoreMenu(false); }} />
                  <MenuBtn icon={<Maximize className="w-4 h-4" />} label={isFullscreen ? 'Quitter Plein Écran' : 'Plein Écran'} onClick={() => { toggleFullscreen(); setMoreMenu(false); }} />
                  <div className="h-[1px] bg-slate-800 my-1" />
                  <MenuBtn icon={musicMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Music className="w-4 h-4 text-purple-300" />} label={musicMuted ? 'Musique : Off' : 'Musique : On'} onClick={() => { toggleMusic(); }} />
                  <MenuBtn icon={muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />} label={muted ? 'Bruitage : Off' : 'Bruitage : On'} onClick={() => { toggleSound(); }} />
                  <div className="h-[1px] bg-slate-800 my-1" />
                  <label className="flex min-h-11 items-center justify-between px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-lg cursor-pointer">
                    <span>Auto-Ondes</span>
                    <input type="checkbox" checked={autoWave} onChange={() => { soundEngine.playClick(); onToggleAutoWave(); }} className="h-11 w-11 rounded accent-amber-500 cursor-pointer" />
                  </label>
                  <MenuBtn icon={<RotateCcw className="w-4 h-4" />} label="Recommencer" onClick={() => { onResetGame(); setMoreMenu(false); }} danger />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {/* Hidden subtitle kept for reference on large screens */}
      <span className="sr-only">{levelSubtitle}</span>
    </header>
  );
};

const MenuBtn: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }> = ({ icon, label, onClick, danger }) => (
  <button type="button" onClick={() => { soundEngine.playClick(); onClick(); }} className={`flex min-h-11 w-full items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${danger ? 'text-red-300 hover:bg-red-950/50' : 'text-slate-200 hover:bg-slate-800'}`}>
    {icon}
    <span>{label}</span>
  </button>
);
