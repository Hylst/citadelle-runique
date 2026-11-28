import React from 'react';
import { Flame, Snowflake, Zap, ShieldAlert, Sparkles, X, ArrowUpCircle, Trash2, Crosshair, HelpCircle } from 'lucide-react';
import { HexCoord, HexTileType, Tower, TowerType } from '../types';
import { TOWER_DICTIONARY, TARGET_PRIORITY_LABELS, getUpgradeCost } from '../utils/hex';
import { soundEngine } from '../utils/sound';
import { Tooltip } from './Tooltip';

interface TileMenuProps {
  selectedCoord: HexCoord | null;
  tileType: HexTileType | null;
  tower: Tower | null;
  gold: number;
  onClose: () => void;
  onBuildTower: (coord: HexCoord, type: TowerType) => void;
  onUpgradeTower: (towerId: string) => void;
  onSellTower: (towerId: string) => void;
  onChangePriority: (towerId: string) => void;
  wouldBlockPath: boolean;
}

export const TileMenu: React.FC<TileMenuProps> = ({
  selectedCoord,
  tileType,
  tower,
  gold,
  onClose,
  onBuildTower,
  onUpgradeTower,
  onSellTower,
  onChangePriority,
  wouldBlockPath
}) => {
  if (!selectedCoord || !tileType || tileType === 'spawn' || tileType === 'castle' || tileType === 'rubble') {
    return null;
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      onClick={handleBackdropClick}
      className="absolute inset-0 z-40 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-3 animate-fade-in select-none"
    >
      <div className="relative w-full max-w-md max-h-[94vh] overflow-y-auto bg-slate-900 border-2 border-purple-500/60 rounded-3xl p-5 sm:p-6 shadow-[0_0_50px_rgba(0,0,0,0.9)] text-slate-100 flex flex-col gap-4">
        
        {/* Header & Coordinates */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-['Cinzel'] font-black text-lg sm:text-xl text-amber-400 tracking-wider">
              {tileType === 'empty' ? 'CONSTRUCTION RUNIQUE' : tileType === 'magma' ? 'FAILLE DE MAGMA' : tileType === 'ice' ? 'PLAQUE GLACIAIRE' : tileType === 'manaCrystal' ? 'CRISTAL DE MANA' : tower ? TOWER_DICTIONARY[tower.type].levels[tower.level - 1]?.name || TOWER_DICTIONARY[tower.type].name : 'TUILE'}
            </h2>
            <p className="font-mono text-xs text-slate-400">
              Coordonnées Telluriques : [{selectedCoord.q}, {selectedCoord.r}]
            </p>
            {tower && (
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                {TOWER_DICTIONARY[tower.type].tags.map(tag => (
                  <span key={tag} className="text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/40 text-purple-300">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-2xl transition-all cursor-pointer active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Environmental Hazards Relic Cards */}
        {tileType === 'magma' && (
          <div className="flex flex-col gap-3 bg-red-950/30 border-2 border-red-500/50 p-4 rounded-2xl">
            <div className="flex items-center gap-2.5 text-red-400 font-black">
              <Flame className="w-6 h-6 animate-pulse" />
              <span>DANGER ENVIRONNEMENTAL ARDENT</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Une faille de magma instable. Tout monstre traversant cette case subit automatiquement de lourds dégâts de brûlure continus. Vous ne pouvez pas bâtir de tour magique directement sur la lave.
            </p>
          </div>
        )}

        {tileType === 'ice' && (
          <div className="flex flex-col gap-3 bg-cyan-950/30 border-2 border-cyan-500/50 p-4 rounded-2xl">
            <div className="flex items-center gap-2.5 text-cyan-400 font-black">
              <Snowflake className="w-6 h-6 animate-spin [animation-duration:12s]" />
              <span>ZONE DE RALENTISSEMENT PERMANENT</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Une plaque de givre éternel. Les monstres qui s&apos;y engagent perdent immédiatement 35% de leur vitesse de pointe. Impossible d&apos;y ancrer une structure de pierre.
            </p>
          </div>
        )}

        {tileType === 'manaCrystal' && (
          <div className="flex flex-col gap-3 bg-purple-950/30 border-2 border-purple-500/50 p-4 rounded-2xl">
            <div className="flex items-center gap-2.5 text-purple-400 font-black">
              <HelpCircle className="w-6 h-6 animate-bounce" />
              <span>FORMATION TELLURIQUE PURIFICATRICE</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Un majestueux cristal d&apos;émeraude et de foudre. Il génère en permanence des flux purificateurs qui accélèrent la régénération de votre réserve de Mana. Préservez-le !
            </p>
          </div>
        )}

        {/* Empty Tile Content */}
        {tileType === 'empty' && (
          <div className="flex flex-col gap-3">
            {wouldBlockPath && (
              <div className="bg-red-950/60 border-2 border-red-500/80 text-red-300 p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-3 animate-pulse shadow-sm">
                <span className="text-xl">⚠️</span>
                <span>Placement interdit : Infuser une tour sur cette dalle bloquerait l&apos;unique passage des monstres vers la Citadelle !</span>
              </div>
            )}

            <p className="text-xs text-slate-300 font-medium">
              Sélectionnez une structure magique à infuser sur cette dalle en ardoise :
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {(['fire', 'ice', 'lightning', 'earth', 'support'] as TowerType[]).map((tType) => {
                const stats = TOWER_DICTIONARY[tType];
                const canAfford = gold >= stats.baseCost;
                const towerLore = tType === 'fire' ? 'Les flammes anciennes nettoient les corruptures telluriques les plus tenaces.' : tType === 'ice' ? 'La glace éternelle incarne la stase et le temps suspendu.' : tType === 'lightning' ? 'L\'éclat de la foudre divine frappe avec une précision chirurgicale.' : tType === 'earth' ? 'La terre se dresse comme un rempart indestructible contre les envahisseurs.' : 'Le pouvoir de l\'autel résonne dans les cœurs des défenseurs.';

                return (
                  <Tooltip 
                    key={tType} 
                    title={stats.name} 
                    description={stats.description}
                    lore={towerLore}
                    stats={[
                      { label: 'Dégâts', value: stats.damage },
                      { label: 'Portée', value: stats.range },
                      { label: 'Attaques/s', value: stats.attackSpeed }
                    ]}
                    position="right"
                  >
                    <button
                      disabled={!canAfford || wouldBlockPath}
                      onClick={() => {
                        if (canAfford && !wouldBlockPath) {
                          onBuildTower(selectedCoord, tType);
                        }
                      }}
                      className={`w-full group relative flex flex-col justify-between p-4 rounded-3xl border-2 text-left transition-all duration-200 cursor-pointer shadow-sm ${
                        wouldBlockPath
                          ? 'bg-slate-950/40 border-slate-800 opacity-50 cursor-not-allowed'
                          : canAfford
                          ? 'bg-slate-950 hover:bg-purple-950/30 border-slate-800 hover:border-amber-500/80 hover:shadow-[0_0_20px_rgba(245,158,11,0.35)] active:scale-95'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div 
                            className="p-2.5 rounded-2xl border shadow-inner"
                            style={{ 
                              backgroundColor: `${stats.elementColor}20`,
                              borderColor: `${stats.elementColor}60`,
                              color: stats.elementColor 
                            }}
                          >
                            {tType === 'fire' && <Flame className="w-5 h-5" />}
                            {tType === 'ice' && <Snowflake className="w-5 h-5" />}
                            {tType === 'lightning' && <Zap className="w-5 h-5" />}
                            {tType === 'earth' && <ShieldAlert className="w-5 h-5" />}
                            {tType === 'support' && <Sparkles className="w-5 h-5" />}
                          </div>
                          <div>
                            <h3 className="font-['Cinzel'] font-black text-sm sm:text-base text-slate-100 group-hover:text-amber-400 transition-colors">
                              {stats.name}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5 font-mono">
                              <span className="text-[10px] text-slate-400">Dégâts : <strong className="text-slate-200">{stats.damage}</strong></span>
                              <span className="text-slate-600">•</span>
                              <span className="text-[10px] text-slate-400">Portée : <strong className="text-slate-200">{stats.range}</strong></span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                        {stats.description}
                      </p>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/80">
                        <span className={`font-mono font-black text-sm flex items-center gap-1 ${canAfford ? 'text-amber-300' : 'text-red-400'}`}>
                          {stats.baseCost} <span className="text-xs">🪙</span>
                        </span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                          wouldBlockPath ? 'bg-red-950 text-red-300' : canAfford ? 'bg-amber-500/20 text-amber-300 group-hover:bg-amber-500 group-hover:text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {wouldBlockPath ? 'Bloqué' : canAfford ? 'Bâtir' : 'Or Insuffisant'}
                        </span>
                      </div>
                    </button>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        )}

        {/* Existing Tower Actions */}
        {tileType === 'tower' && tower && (
          <div className="flex flex-col gap-5">
            {/* Tower stats exact preview */}
            <div className="flex flex-col gap-3 bg-slate-950 p-4 rounded-3xl border-2 border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Transcendance Tellurique</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((star) => (
                    <Sparkles key={star} className={`w-4 h-4 ${star <= tower.level ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mt-1 font-mono text-xs">
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex flex-col shadow-inner">
                  <span className="text-[10px] text-slate-400">Dégâts par frappe</span>
                  <span className="text-base font-black text-slate-200 mt-0.5 flex items-center gap-1">
                    <span>{tower.damage}</span>
                    {tower.level < 3 && <span className="text-emerald-400 text-xs font-bold font-mono">+{(TOWER_DICTIONARY[tower.type].damage * 0.4).toFixed(0)}</span>}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex flex-col shadow-inner">
                  <span className="text-[10px] text-slate-400">Vitesse d&apos;attaque</span>
                  <span className="text-base font-black text-slate-200 mt-0.5">
                    {tower.attackSpeed.toFixed(2)}/s
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex flex-col shadow-inner">
                  <span className="text-[10px] text-slate-400">Monstres Vaincus</span>
                  <span className="text-base font-black text-amber-400 mt-0.5">
                    {tower.totalKills}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex flex-col shadow-inner">
                  <span className="text-[10px] text-slate-400">Dégâts Infligés</span>
                  <span className="text-base font-black text-cyan-400 mt-0.5">
                    {Math.floor(tower.totalDamageDealt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Targeting Priority selection */}
            {tower.type !== 'support' && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-slate-400 font-bold">Ordre de Cible :</span>
                <button
                  onClick={() => onChangePriority(tower.id)}
                  className="flex items-center justify-between px-4 py-3.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-cyan-500 rounded-2xl text-sm font-bold transition-all cursor-pointer group shadow-sm"
                >
                  <div className="flex items-center gap-3 text-cyan-400">
                    <Crosshair className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    <span className="text-slate-100">{TARGET_PRIORITY_LABELS[tower.targetPriority] || 'Plus Proche'}</span>
                  </div>
                  <span className="text-xs text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors">
                    Modifier 🔄
                  </span>
                </button>
              </div>
            )}

            {/* Evolution Path Preview */}
            {tower.level < 3 && (
              <div className="bg-gradient-to-r from-emerald-950/40 to-teal-950/30 border border-emerald-500/40 p-3.5 rounded-2xl flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Prochaine Évolution
                  </span>
                  <span className="font-['Cinzel'] font-black text-sm text-emerald-300">
                    {TOWER_DICTIONARY[tower.type].levels[tower.level]?.name}
                  </span>
                </div>
                {TOWER_DICTIONARY[tower.type].levels[tower.level]?.ability && (
                  <p className="text-[11px] text-emerald-200/90 leading-snug flex items-start gap-1.5">
                    <span className="text-amber-400 mt-0.5">⚡</span>
                    <span>{TOWER_DICTIONARY[tower.type].levels[tower.level].ability}</span>
                  </p>
                )}
              </div>
            )}

            {/* Upgrade & Sell */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              {tower.level < 3 ? (
                <button
                  disabled={gold < getUpgradeCost(tower.type, tower.level)}
                  onClick={() => onUpgradeTower(tower.id)}
                  className={`flex items-center justify-center gap-2 py-4 px-4 rounded-2xl font-['Cinzel'] font-bold text-sm transition-all cursor-pointer shadow-sm ${
                    gold >= getUpgradeCost(tower.type, tower.level)
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] active:scale-95'
                      : 'bg-slate-800/80 border border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <ArrowUpCircle className="w-5 h-5" />
                  <span>Évoluer ({getUpgradeCost(tower.type, tower.level)} 🪙)</span>
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 py-4 px-4 bg-amber-500/20 border-2 border-amber-500/40 text-amber-300 rounded-2xl font-['Cinzel'] font-black text-sm">
                  <Sparkles className="w-5 h-5" />
                  <span>Transcendance Suprême</span>
                </div>
              )}

              <button
                onClick={() => onSellTower(tower.id)}
                className="flex items-center justify-center gap-2 py-4 px-4 bg-red-950/60 hover:bg-red-900/80 border border-red-500/60 hover:border-red-500 text-red-200 hover:text-white rounded-2xl font-['Cinzel'] font-bold text-sm transition-all active:scale-95 cursor-pointer shadow-sm"
              >
                <Trash2 className="w-5 h-5 text-red-400" />
                <span>Démanteler (+{Math.floor(TOWER_DICTIONARY[tower.type].baseCost * (0.8 + (tower.level - 1) * 0.4))} 🪙)</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
