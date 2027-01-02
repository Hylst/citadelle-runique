import React from 'react';
import { X, Settings as SettingsIcon, Volume2, Music, VolumeX, Sparkles, Zap, Gauge, Trash2, Eye, EyeOff } from 'lucide-react';
import { GameSettings, Difficulty, DIFFICULTY_MULTIPLIERS } from '../types';
import { soundEngine } from '../utils/sound';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onClose: () => void;
  onResetProgress: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
  onResetProgress
}) => {
  if (!isOpen) return null;

  const update = (partial: Partial<GameSettings>) => {
    const next = { ...settings, ...partial };
    onUpdateSettings(next);
  };

  const updateVolume = (key: 'masterVolume' | 'musicVolume' | 'sfxVolume', value: number) => {
    update({ [key]: value });
    // Audible feedback when adjusting SFX
    if (key === 'sfxVolume') soundEngine.playClick();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fade-in select-none">
      <div role="dialog" aria-modal="true" aria-labelledby="settings-title" className="relative w-full max-w-2xl max-h-[92vh] bg-slate-900 border-2 border-cyan-500/60 rounded-3xl p-6 sm:p-8 shadow-[0_0_60px_rgba(6,182,212,0.3)] text-slate-100 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/40 rounded-2xl text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
              <SettingsIcon className="w-7 h-7 animate-spin [animation-duration:8s]" />
            </div>
            <div>
              <h2 id="settings-title" className="font-['Cinzel'] font-black text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-cyan-400 to-blue-400 tracking-wider">
                PARAMÈTRES TELLURIQUES
              </h2>
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                Personnalisez votre expérience de défense magique
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Fermer les paramètres"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-800 text-slate-400 transition-all hover:bg-slate-700 hover:text-white cursor-pointer active:scale-95"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mt-5 pr-2 flex flex-col gap-6" tabIndex={0} role="region" aria-label="Contenu des paramètres">

          {/* AUDIO SECTION */}
          <section className="flex flex-col gap-4">
            <h3 className="font-['Cinzel'] font-bold text-sm text-cyan-300 uppercase tracking-widest flex items-center gap-2">
              <Volume2 className="w-4 h-4" /> Audio & Ambiance Sonore
            </h3>
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex flex-col gap-4">
              <VolumeSlider icon={<Volume2 className="w-5 h-5 text-slate-300" />} label="Volume Général" value={settings.masterVolume} onChange={(v) => updateVolume('masterVolume', v)} />
              <div className="h-[1px] bg-slate-800" />
              <VolumeSlider icon={<Music className="w-5 h-5 text-purple-300" />} label="Musique d'Ambiance" value={settings.musicVolume} onChange={(v) => updateVolume('musicVolume', v)} />
              <div className="h-[1px] bg-slate-800" />
              <VolumeSlider icon={<Zap className="w-5 h-5 text-amber-300" />} label="Bruitages (FX)" value={settings.sfxVolume} onChange={(v) => updateVolume('sfxVolume', v)} />
            </div>
          </section>

          {/* DIFFICULTY SECTION */}
          <section className="flex flex-col gap-4">
            <h3 className="font-['Cinzel'] font-bold text-sm text-amber-300 uppercase tracking-widest flex items-center gap-2">
              <Gauge className="w-4 h-4" /> Difficulté du Royaume
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(Object.keys(DIFFICULTY_MULTIPLIERS) as Difficulty[]).map((diff) => {
                const cfg = DIFFICULTY_MULTIPLIERS[diff];
                const isActive = settings.difficulty === diff;
                const color = diff === 'apprenti' ? 'emerald' : diff === 'chevalier' ? 'amber' : 'red';
                return (
                  <button
                    key={diff}
                    onClick={() => {
                      soundEngine.playClick();
                      update({ difficulty: diff });
                    }}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      isActive
                        ? `bg-${color}-950/40 border-${color}-500 shadow-[0_0_18px_rgba(255,255,255,0.1)] scale-[1.02]`
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className={`font-['Cinzel'] font-black text-base mb-1 ${isActive ? `text-${color}-300` : 'text-slate-300'}`}>
                      {cfg.label}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug">{cfg.description}</p>
                    {isActive && <div className="mt-2 text-[10px] font-mono text-slate-300 flex flex-col gap-0.5">
                      <span>PV Ennemis: x{cfg.enemyHp}</span>
                      <span>Or Gagné: x{cfg.goldReward}</span>
                    </div>}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 italic flex items-center gap-1.5">
              <span>ℹ️</span> La difficulté s'applique au prochain royaume lancé.
            </p>
          </section>

          {/* VISUAL & GAMEPLAY SECTION */}
          <section className="flex flex-col gap-4">
            <h3 className="font-['Cinzel'] font-bold text-sm text-purple-300 uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Graphismes & Gameplay
            </h3>
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex flex-col gap-1">
              <ToggleRow
                icon={<Sparkles className="w-5 h-5 text-fuchsia-300" />}
                label="Qualité des Particules"
                description="Désactivez sur les appareils moins puissants"
                value={settings.particleQuality === 'élevée'}
                onChange={(v) => update({ particleQuality: v ? 'élevée' : 'faible' })}
              />
              <div className="h-[1px] bg-slate-800 my-1" />
              <ToggleRow
                icon={<Zap className="w-5 h-5 text-amber-300" />}
                label="Tremblement d'Écran"
                description="Secousses dynamiques lors des explosions"
                value={settings.screenShake}
                onChange={(v) => update({ screenShake: v })}
              />
              <div className="h-[1px] bg-slate-800 my-1" />
              <ToggleRow
                icon={settings.damageNumbers ? <Eye className="w-5 h-5 text-emerald-300" /> : <EyeOff className="w-5 h-5 text-slate-400" />}
                label="Chiffres de Dégâts"
                description="Affiche les dégâts flottants au combat"
                value={settings.damageNumbers}
                onChange={(v) => update({ damageNumbers: v })}
              />
              <div className="h-[1px] bg-slate-800 my-1" />
              <ToggleRow
                icon={settings.showRangeOnHover ? <Eye className="w-5 h-5 text-cyan-300" /> : <EyeOff className="w-5 h-5 text-slate-400" />}
                label="Portée au Survol"
                description="Affiche la portée des tours au survol"
                value={settings.showRangeOnHover}
                onChange={(v) => update({ showRangeOnHover: v })}
              />
            </div>
          </section>

          {/* DANGER ZONE */}
          <section className="flex flex-col gap-3">
            <h3 className="font-['Cinzel'] font-bold text-sm text-red-400 uppercase tracking-widest flex items-center gap-2">
              <Trash2 className="w-4 h-4" /> Zone de Danger
            </h3>
            <button
              onClick={() => {
                soundEngine.playSell();
                onResetProgress();
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-red-950/50 hover:bg-red-900/70 border-2 border-red-500/50 hover:border-red-500 text-red-200 hover:text-white rounded-2xl font-['Cinzel'] font-bold text-sm transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Trash2 className="w-5 h-5 text-red-400" />
              <span>Réinitialiser Toute la Progression</span>
            </button>
          </section>

        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-slate-800 text-center text-xs text-slate-400 font-mono flex items-center justify-center gap-2 shrink-0">
          <VolumeX className="w-3.5 h-3.5 text-slate-600" />
          <span>Citadelle Runique • Créateur : Hylst - Geoffroy (avec l'aide d'une IA) • Graphismes générés par IA</span>
        </div>

      </div>
    </div>
  );
};

const VolumeSlider: React.FC<{ icon: React.ReactNode; label: string; value: number; onChange: (v: number) => void }> = ({ icon, label, value, onChange }) => (
  <div className="flex items-center gap-3">
    <div className="shrink-0">{icon}</div>
    <div className="flex-1 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-200">{label}</span>
        <span className="text-xs font-mono font-bold text-cyan-300">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-cyan-500"
      />
    </div>
  </div>
);

const ToggleRow: React.FC<{ icon: React.ReactNode; label: string; description: string; value: boolean; onChange: (v: boolean) => void }> = ({ icon, label, description, value, onChange }) => (
  <div className="flex items-center justify-between gap-3 py-1">
    <div className="flex items-center gap-3">
      <div className="shrink-0">{icon}</div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-slate-200">{label}</span>
        <span className="text-[10px] text-slate-400">{description}</span>
      </div>
    </div>
    <button
      type="button"
      aria-label={label}
      aria-pressed={value}
      onClick={() => {
        soundEngine.playClick();
        onChange(!value);
      }}
      className="relative flex h-11 w-14 shrink-0 items-center justify-center cursor-pointer"
    >
      <span className={`relative block h-6 w-12 rounded-full transition-colors ${value ? 'bg-cyan-500' : 'bg-slate-700'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${value ? 'translate-x-6' : 'translate-x-0.5'}`} />
      </span>
    </button>
  </div>
);
