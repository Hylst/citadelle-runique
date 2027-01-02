import React from 'react';
import { Flame, Snowflake, Sparkles } from 'lucide-react';
import { ActiveSpell } from '../types';
import { soundEngine } from '../utils/sound';
import { Tooltip } from './Tooltip';

interface ActiveSpellsProps {
  spells: Record<string, ActiveSpell>;
  mana: number;
  onSelectSpell: (spellId: 'meteor' | 'blizzard' | 'repair') => void;
  selectedSpellId: 'meteor' | 'blizzard' | 'repair' | null;
  onCancelSpell: () => void;
  isTowerBoostActive?: boolean;
}

export const ActiveSpells: React.FC<ActiveSpellsProps> = ({
  spells,
  mana,
  onSelectSpell,
  selectedSpellId,
  onCancelSpell,
  isTowerBoostActive
}) => {
  // Global shortcut keys
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) return;
      if (e.key === '1') {
        e.preventDefault();
        onSelectSpell('meteor');
      } else if (e.key === '2') {
        e.preventDefault();
        onSelectSpell('blizzard');
      } else if (e.key === '3') {
        e.preventDefault();
        onSelectSpell('repair');
      } else if (e.key === 'Escape' && selectedSpellId) {
        onCancelSpell();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectSpell, onCancelSpell, selectedSpellId]);

  return (
    <>
      {/* If a targeting spell is active, show instructions */}
      {selectedSpellId === 'meteor' && (
        <div className="absolute top-20 left-1/2 z-40 flex w-[calc(100%-1rem)] max-w-2xl -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-orange-500/80 bg-orange-950/90 px-3 py-2 shadow-[0_0_30px_rgba(249,115,22,0.5)] sm:gap-3 sm:px-6 sm:py-3">
          <Flame className="w-6 h-6 text-orange-400 animate-pulse" />
          <div className="min-w-0 text-center">
            <p className="font-['Cinzel'] font-bold text-orange-200 text-sm sm:text-base">
              INCANTATION DE MÉTÉORE ACTIVE
            </p>
            <p className="text-xs text-orange-300">
              Cliquez sur n&apos;importe quelle case pour déclencher l&apos;impact (Échap pour annuler)
            </p>
          </div>
          <button
            onClick={onCancelSpell}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            Annuler
          </button>
        </div>
      )}

      {/* Floating Spell Hotbar at bottom center/left */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-30 flex items-center gap-3 bg-slate-950/90 backdrop-blur-md p-2 sm:p-2.5 rounded-2xl border border-slate-800/80 shadow-2xl">
        
        {/* Meteor Strike */}
        <Tooltip title={spells.meteor.name} description={spells.meteor.description} lore={spells.meteor.lore} stats={[{ label: 'Mana', value: spells.meteor.manaCost }, { label: 'Dégâts', value: '500+' }, { label: 'Rayon', value: '190px' }]}>
          <SpellButton
            spell={spells.meteor}
            mana={mana}
            isSelected={selectedSpellId === 'meteor'}
            onClick={() => onSelectSpell('meteor')}
            icon={<Flame className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400" />}
            shortcut="1"
            gradient="from-orange-600 to-amber-600"
            glowColor="rgba(249,115,22,0.4)"
          />
        </Tooltip>

        <div className="w-[1px] h-10 bg-slate-800/80" />

        {/* Astral Blizzard */}
        <Tooltip title={spells.blizzard.name} description={spells.blizzard.description} lore={spells.blizzard.lore} stats={[{ label: 'Mana', value: spells.blizzard.manaCost }, { label: 'Durée Gel', value: '4.5s' }]}>
          <SpellButton
            spell={spells.blizzard}
            mana={mana}
            onClick={() => onSelectSpell('blizzard')}
            icon={<Snowflake className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />}
            shortcut="2"
            gradient="from-cyan-600 to-blue-600"
            glowColor="rgba(6,182,212,0.4)"
          />
        </Tooltip>

        <div className="w-[1px] h-10 bg-slate-800/80" />

        {/* Divine Repair / Overcharge */}
        <Tooltip title={spells.repair.name} description={spells.repair.description} lore={spells.repair.lore} stats={[{ label: 'Mana', value: spells.repair.manaCost }, { label: 'Soin', value: '+15 HP' }, { label: 'Buff', value: 'x2 Vit. 8s' }]}>
          <SpellButton
            spell={spells.repair}
            mana={mana}
            onClick={() => onSelectSpell('repair')}
            icon={<Sparkles className={`w-5 h-5 sm:w-6 sm:h-6 ${isTowerBoostActive ? 'text-amber-300 animate-spin' : 'text-purple-400'}`} />}
            shortcut="3"
            gradient="from-purple-600 to-indigo-600"
            glowColor="rgba(168,85,247,0.4)"
            isBoostActive={isTowerBoostActive}
          />
        </Tooltip>

      </div>
    </>
  );
};

interface SpellButtonProps {
  spell: ActiveSpell;
  mana: number;
  isSelected?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  shortcut: string;
  gradient: string;
  glowColor: string;
  isBoostActive?: boolean;
}

const SpellButton: React.FC<SpellButtonProps> = ({
  spell,
  mana,
  isSelected,
  onClick,
  icon,
  shortcut,
  gradient,
  glowColor,
  isBoostActive
}) => {
  const isCooldown = spell.currentCooldown > 0;
  const isOOM = mana < spell.manaCost;
  const isDisabled = isCooldown || isOOM || spell.isActive;

  return (
    <button
      onClick={() => {
        if (!isDisabled) {
          soundEngine.playClick();
          onClick();
        }
      }}
      disabled={isDisabled}
      className={`relative group flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl border transition-all duration-200 select-none text-left cursor-pointer ${
        isSelected
          ? `bg-gradient-to-br ${gradient} border-white shadow-[0_0_20px_white] scale-105`
          : isBoostActive
          ? 'bg-gradient-to-br from-amber-500/40 to-purple-600/40 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.6)] animate-pulse'
          : isDisabled
          ? 'bg-slate-900/60 border-slate-800 opacity-60 cursor-not-allowed'
          : `bg-slate-900 hover:bg-slate-800 border-slate-700/80 hover:border-slate-500 hover:shadow-[0_0_15px_${glowColor}] active:scale-95`
      }`}
      title={`${spell.name} - ${spell.description} (Coût : ${spell.manaCost} Mana)`}
    >
      {/* Icon & active spark */}
      <div className="relative flex items-center justify-center">
        {icon}
      </div>

      {/* Title snippet or Cost */}
      <div className="mt-1 flex items-center gap-1 font-mono text-[10px] font-bold">
        <span className={`${isOOM ? 'text-red-400' : 'text-cyan-300'}`}>{spell.manaCost}</span>
        <span className="text-[9px] text-cyan-400">⚡</span>
      </div>

      {/* Keyboard Shortcut badge */}
      <span className="keyboard-only absolute top-1 left-1 px-1.5 py-0.5 bg-slate-950/80 border border-slate-800 rounded font-mono text-[9px] font-bold text-slate-400 group-hover:text-white">
        {shortcut}
      </span>

      {/* Cooldown Overlay */}
      {isCooldown && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center border border-slate-800 z-10">
          <span className="font-mono font-black text-sm sm:text-base text-amber-400 animate-pulse">
            {Math.ceil(spell.currentCooldown)}s
          </span>
        </div>
      )}
    </button>
  );
};
