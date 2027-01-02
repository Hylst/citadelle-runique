import React from 'react';
import { Info, Users, Clock, AlertTriangle } from 'lucide-react';
import { WaveConfig } from '../types';

interface WaveTimelineProps {
  currentWave: WaveConfig | null;
  nextWave: WaveConfig | null;
  isWaveActive: boolean;
  totalWaves: number;
}

export const WaveTimeline: React.FC<WaveTimelineProps> = ({
  currentWave,
  nextWave,
  isWaveActive,
  totalWaves
}) => {
  const displayWave = isWaveActive ? currentWave : nextWave;

  if (!displayWave) return null;

  return (
    <div className="wave-timeline absolute top-[5rem] sm:top-20 left-2 sm:left-6 z-30 max-w-[16rem] sm:max-w-sm bg-slate-900/90 backdrop-blur-md border-2 border-slate-800 rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-[0_0_25px_rgba(0,0,0,0.8)] text-slate-100 flex flex-col gap-2.5 sm:gap-3 pointer-events-auto transition-all duration-300 hover:bg-slate-900/95 select-none group">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isWaveActive ? 'bg-red-500 animate-ping shadow-[0_0_8px_red]' : 'bg-amber-400 animate-pulse shadow-[0_0_8px_yellow]'}`} />
          <h2 className="font-['Cinzel'] font-black text-xs sm:text-base text-amber-300 tracking-wider flex items-center gap-2">
            <span>{displayWave.title}</span>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md font-mono font-bold border border-amber-500/30">
              #{displayWave.waveNumber}/{totalWaves}
            </span>
          </h2>
        </div>
        <span className="wave-status text-[10px] text-slate-400 font-mono flex items-center gap-1 font-bold uppercase tracking-wider bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
          <Info className="w-3 h-3 text-cyan-400" />
          <span>{isWaveActive ? 'En Action' : 'Préparation'}</span>
        </span>
      </div>

      {/* Algorithmic Director telluric message info */}
      {displayWave.directorAction.message && (
        <div className="bg-purple-950/50 border border-purple-500/50 p-3 rounded-2xl text-xs text-purple-200 flex items-start gap-2.5 leading-snug shadow-sm">
          <AlertTriangle className="w-4 h-4 text-purple-400 shrink-0 mt-0.5 animate-bounce" />
          <span>{displayWave.directorAction.message}</span>
        </div>
      )}

      {/* Composition Breakdown */}
      <div className="wave-details flex flex-col gap-2 bg-slate-950/90 p-3 rounded-2xl border border-slate-800/90 shadow-inner">
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-black uppercase tracking-wider">
          <span className="flex items-center gap-1"><Users className="w-3 h-3 text-amber-400" /> Forces Ennemies</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-cyan-400" /> Intervalle</span>
        </div>

        <div className="flex flex-wrap gap-2 mt-0.5">
          {displayWave.enemies.map((enemyCfg, idx) => {
            return (
              <div 
                key={idx} 
                className="flex items-center gap-1.5 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-800 text-xs font-mono group-hover:border-slate-700 transition-colors"
              >
                {enemyCfg.type === 'goblin' && (
                  <span className="w-3 h-3 bg-emerald-500 [clip-path:polygon(50%_0%,100%_100%,0%_100%)] inline-block shadow-sm" title="Gobelin (Triangle - Très Rapide)" />
                )}
                {enemyCfg.type === 'orc' && (
                  <span className="w-3 h-3 bg-orange-500 [clip-path:polygon(50%_0%,100%_38%,82%_100%,18%_100%,0%_38%)] inline-block shadow-sm" title="Orque (Pentagone - Robuste)" />
                )}
                {enemyCfg.type === 'wraith' && (
                  <span className="w-3 h-3 bg-purple-400 [clip-path:polygon(50%_0%,63%_38%,100%_50%,63%_62%,50%_100%,38%_62%,0%_50%,38%_38%)] inline-block shadow-sm" title="Spectre (Étoile - Bouclier Magique)" />
                )}
                {enemyCfg.type === 'golem' && (
                  <span className="w-3 h-3 bg-amber-700 rounded-sm inline-block shadow-sm" title="Golem de Granit (Octagone - Se divise en 2)" />
                )}
                {enemyCfg.type === 'boss' && (
                  <span className="w-3.5 h-3.5 bg-gradient-to-r from-red-500 via-amber-400 to-red-500 rounded-full inline-block animate-pulse shadow-[0_0_8px_red]" title="Seigneur Tellurique Suprême" />
                )}
                
                <span className="font-black text-slate-100">{enemyCfg.count}x</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">{enemyCfg.type}</span>
                <span className="text-[9px] text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded-md ml-1 border border-cyan-800 font-bold">
                  {(enemyCfg.spawnInterval).toFixed(1)}s
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
