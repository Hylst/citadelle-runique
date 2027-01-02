import React, { useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Shield,
  Coins,
  Zap,
  Flame,
  Snowflake,
  Map,
  Crown,
  Hexagon,
  Target,
  BookOpen
} from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

interface OnboardingStep {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentColor: string;
  content: React.ReactNode;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete, onSkip }) => {
  const [stepIndex, setStepIndex] = useState(0);

  if (!isOpen) return null;

  const steps: OnboardingStep[] = [
    {
      title: 'Bienvenue, Gardien',
      subtitle: 'Citadelle Runique vous accueille',
      icon: <Crown className="w-8 h-8" />,
      accentColor: '#f59e0b',
      content: (
        <div className="flex flex-col gap-4 text-sm sm:text-base text-slate-200 leading-relaxed">
          <p>
            <strong className="text-amber-300 font-['Cinzel'] text-lg">Citadelle Runique</strong> est un tower defense
            tactique sur grille hexagonale, dans un univers médiéval-fantastique aux lignes vectorielles épurées.
          </p>
          <p>
            Votre mission est claire : <strong className="text-emerald-300">protéger la Citadelle</strong> contre des
            hordes de monstres qui surgissent du portail et tentent d&apos;atteindre votre forteresse.
          </p>
          <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 mt-2">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-300">
              Ce guide vous présente l&apos;essentiel en quelques étapes. Vous pourrez le rouvrir à tout moment depuis
              le menu <strong className="text-amber-300">Encyclopédie</strong>.
            </p>
          </div>
        </div>
      )
    },
    {
      title: 'La Grille Hexagonale',
      subtitle: 'Comprendre le terrain',
      icon: <Hexagon className="w-8 h-8" />,
      accentColor: '#22d3ee',
      content: (
        <div className="flex flex-col gap-4 text-sm text-slate-200 leading-relaxed">
          <p>
            L&apos;arène est composée de <strong className="text-cyan-300">tuiles hexagonales</strong>. Les monstres
            surgissent du <strong className="text-purple-300">portail (à gauche)</strong> et cherchent le chemin le plus
            court vers votre <strong className="text-amber-300">Citadelle (à droite)</strong>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-3 flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shrink-0 text-lg">🌀</div>
              <div className="min-w-0">
                <div className="font-bold text-cyan-300 text-xs">Portail</div>
                <p className="text-[11px] text-slate-400 leading-snug">Apparition des ennemis</p>
              </div>
            </div>
            <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0 text-lg">🏰</div>
              <div className="min-w-0">
                <div className="font-bold text-amber-300 text-xs">Citadelle</div>
                <p className="text-[11px] text-slate-400 leading-snug">À protéger à tout prix</p>
              </div>
            </div>
            <div className="bg-slate-950/80 border border-slate-700 rounded-xl p-3 flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-600 flex items-center justify-center shrink-0 text-lg">⬢</div>
              <div className="min-w-0">
                <div className="font-bold text-slate-200 text-xs">Dalle vide</div>
                <p className="text-[11px] text-slate-400 leading-snug">Posez vos tours ici</p>
              </div>
            </div>
            <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-3 flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-purple-500/15 border border-purple-500/40 flex items-center justify-center shrink-0 text-lg">🪨</div>
              <div className="min-w-0">
                <div className="font-bold text-purple-300 text-xs">Gravats</div>
                <p className="text-[11px] text-slate-400 leading-snug">Obstacles infranchissables</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Bâtir des Tours',
      subtitle: 'Vos armes magiques',
      icon: <Shield className="w-8 h-8" />,
      accentColor: '#10b981',
      content: (
        <div className="flex flex-col gap-3 text-sm text-slate-200 leading-relaxed">
          <p>
            Cliquez sur une <strong className="text-emerald-300">dalle vide</strong> pour ouvrir le menu de
            construction et placer une tour magique. Chaque type a son rôle :
          </p>
          <div className="flex flex-col gap-2">
            <TowerLine icon={<Flame className="w-4 h-4 text-orange-400" />} name="Spire de Feu" color="border-orange-500/40 bg-orange-950/30" desc="Boules explosives à dégâts de zone. Brûle continuellement." />
            <TowerLine icon={<Snowflake className="w-4 h-4 text-cyan-400" />} name="Cristal Glaciaire" color="border-cyan-500/40 bg-cyan-950/30" desc="Ralentit fortement les ennemis touchés." />
            <TowerLine icon={<Zap className="w-4 h-4 text-purple-400" />} name="Obélisque de Foudre" color="border-purple-500/40 bg-purple-950/30" desc="Frappe instantanée à très longue portée, rebondit." />
            <TowerLine icon={<Shield className="w-4 h-4 text-emerald-400" />} name="Pilier Tellurique" color="border-emerald-500/40 bg-emerald-950/30" desc="Lourds dégâts uniques, brise l&apos;armure ennemie." />
            <TowerLine icon={<Sparkles className="w-4 h-4 text-amber-400" />} name="Autel Runic" color="border-amber-500/40 bg-amber-950/30" desc="Amplifie les tours adjacentes (aura passive)." />
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-200 flex items-start gap-2">
            <span className="text-base shrink-0">💡</span>
            <span>
              <strong>L&apos;art de la mazarisation</strong> : utilisez vos tours comme des murs pour forcer les
              ennemis à parcourir un long labyrinthe sous votre feu.
            </span>
          </div>
        </div>
      )
    },
    {
      title: 'Vos Ressources',
      subtitle: 'Gérez Or, Mana et Citadelle',
      icon: <Coins className="w-8 h-8" />,
      accentColor: '#f59e0b',
      content: (
        <div className="flex flex-col gap-3 text-sm text-slate-200 leading-relaxed">
          <p>Trois ressources gouvernent votre stratégie, visibles en haut de l&apos;écran :</p>
          <div className="flex flex-col gap-2.5">
            <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
                <Coins className="w-5 h-5 text-amber-400" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-amber-300 text-sm">Or 🪙</div>
                <p className="text-xs text-slate-400 leading-snug">Gagné en éliminant les monstres. Sert à bâtir et améliorer les tours.</p>
              </div>
            </div>
            <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-3 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-cyan-300 text-sm">Mana ⚡</div>
                <p className="text-xs text-slate-400 leading-snug">Régénère en continu. Permet d&apos;incanter les sorts puissants.</p>
              </div>
            </div>
            <div className="bg-slate-950/80 border border-emerald-500/30 rounded-xl p-3 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-emerald-300 text-sm">Citadelle 🛡️</div>
                <p className="text-xs text-slate-400 leading-snug">Si elle tombe à 0, la partie est perdue. Protégez-la !</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Sorts Divins',
      subtitle: 'Vos pouvoirs ultimes',
      icon: <Sparkles className="w-8 h-8" />,
      accentColor: '#c084fc',
      content: (
        <div className="flex flex-col gap-3 text-sm text-slate-200 leading-relaxed">
          <p>
            Trois sorts puissants sont accessibles en bas de l&apos;écran. Utilisez-les avec sagesse dans les moments
            critiques :
          </p>
          <div className="flex flex-col gap-2">
            <SpellLine kbd="1" icon={<Flame className="w-4 h-4 text-orange-400" />} name="Frappe de Météore" desc="Cliquez sur une case pour pulvériser les ennemis et désintégrer les gravats." />
            <SpellLine kbd="2" icon={<Snowflake className="w-4 h-4 text-cyan-400" />} name="Blizzard Astral" desc="Fige instantanément tous les monstres présents pendant 4,5 secondes." />
            <SpellLine kbd="3" icon={<Sparkles className="w-4 h-4 text-purple-400" />} name="Renfort Divin" desc="Restaure 15 PV à la Citadelle et double la cadence de tir pendant 8s." />
          </div>
          <div className="keyboard-only bg-purple-500/10 border border-purple-500/30 rounded-xl p-3 text-xs text-purple-200 flex items-start gap-2">
            <Target className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Raccourcis clavier</strong> : appuyez sur <kbd className="bg-slate-800 px-1.5 py-0.5 rounded font-mono">1</kbd>, <kbd className="bg-slate-800 px-1.5 py-0.5 rounded font-mono">2</kbd> ou <kbd className="bg-slate-800 px-1.5 py-0.5 rounded font-mono">3</kbd> pour activer un sort.
            </span>
          </div>
        </div>
      )
    },
    {
      title: 'Ondes & Royaumes',
      subtitle: 'Votre conquête commence',
      icon: <Map className="w-8 h-8" />,
      accentColor: '#c084fc',
      content: (
        <div className="flex flex-col gap-3 text-sm text-slate-200 leading-relaxed">
          <p>
            Chaque royaume est composé de <strong className="text-amber-300">5 ondes successives</strong>, dont une
            dernière onde de boss. Entre chaque onde, prenez le temps de renforcer vos défenses.
          </p>
          <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-3 text-xs text-slate-300 leading-snug">
            <div className="flex items-center gap-2 mb-2">
              <Map className="w-4 h-4 text-purple-300" />
              <strong className="text-purple-300">8 Royaumes à conquérir</strong>
            </div>
            <p>
              Triomphez d&apos;un royaume pour débloquer le suivant. Chaque victoire vous rapporte jusqu&apos;à
              <strong className="text-amber-300"> 3 étoiles ⭐</strong> selon les PV restants de votre Citadelle.
            </p>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-200 flex items-start gap-2">
            <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Besoin d&apos;aide en cours de jeu ? Le bouton <strong>Encyclopédie</strong> du menu contient tous les
              détails sur les tours, sorts, ennemis et mécaniques.
            </span>
          </div>
          <p className="text-center font-['Cinzel'] font-bold text-amber-300 mt-1 text-base">
            ⚔️ Que les flux telluriques vous protègent ⚔️
          </p>
        </div>
      )
    }
  ];

  const currentStep = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const goNext = () => {
    if (isLast) {
      soundEngine.playUpgrade();
      onComplete();
    } else {
      soundEngine.playClick();
      setStepIndex(stepIndex + 1);
    }
  };

  const goPrev = () => {
    if (!isFirst) {
      soundEngine.playClick();
      setStepIndex(stepIndex - 1);
    }
  };

  const handleSkip = () => {
    soundEngine.playClick();
    onSkip();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fade-in select-none">
      <div
        role="dialog" aria-modal="true" aria-labelledby="onboarding-title"
        className="relative w-full max-w-2xl max-h-[95vh] bg-slate-900 border-2 rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.95)] text-slate-100 flex flex-col overflow-hidden"
        style={{ borderColor: `${currentStep.accentColor}90` }}
      >
        {/* Ambient glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ backgroundColor: currentStep.accentColor }}
        />

        {/* Header */}
        <div className="relative flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg"
              style={{
                backgroundColor: `${currentStep.accentColor}20`,
                color: currentStep.accentColor,
                borderWidth: 2,
                borderColor: `${currentStep.accentColor}60`,
                borderStyle: 'solid'
              }}
            >
              {currentStep.icon}
            </div>
            <div className="min-w-0">
              <h2
                id="onboarding-title" className="font-['Cinzel'] font-black text-lg sm:text-2xl tracking-wider leading-tight break-words"
                style={{ color: currentStep.accentColor }}
              >
                {currentStep.title}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 font-medium tracking-wide break-words">
                {currentStep.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            aria-label="Fermer le tutoriel"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-800 text-slate-400 transition-all hover:bg-slate-700 hover:text-white cursor-pointer active:scale-95"
            title="Passer le tutoriel"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Step indicator dots */}
        <div className="px-4 sm:px-6 pt-4 shrink-0">
          <div className="flex items-center justify-center">
            {steps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStepIndex(idx);
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full cursor-pointer"
                aria-label={`Étape ${idx + 1}`}
                aria-current={idx === stepIndex ? 'step' : undefined}
              >
                <span
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIndex
                      ? 'w-8 bg-gradient-to-r from-amber-400 to-amber-500'
                      : idx < stepIndex
                      ? 'w-1.5 bg-amber-500/60'
                      : 'w-1.5 bg-slate-700'
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="text-center text-[10px] text-slate-500 font-mono mt-2">
            Étape {stepIndex + 1} sur {steps.length}
          </div>
        </div>

        {/* Step content (scrollable) */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 relative" tabIndex={0} role="region" aria-label={`Étape ${stepIndex + 1} : ${currentStep.title}`}>
          {currentStep.content}
        </div>

        {/* Footer Navigation */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <button
            type="button"
            onClick={goPrev}
            disabled={isFirst}
            aria-label="Précédent"
            className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
              isFirst
                ? 'bg-slate-900 text-slate-600 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 active:scale-95'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Précédent</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex min-h-11 items-center justify-center px-2 text-[11px] sm:text-xs text-slate-300 hover:text-white font-medium transition-colors cursor-pointer"
          >
            Passer le tutoriel
          </button>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-xl font-['Cinzel'] font-bold text-sm transition-all cursor-pointer active:scale-95 shadow-lg"
            style={{
              background: isLast
                ? 'linear-gradient(to right, #f59e0b, #f97316)'
                : `linear-gradient(to right, ${currentStep.accentColor}, ${currentStep.accentColor}dd)`,
              color: '#0f172a',
              boxShadow: `0 0 20px ${currentStep.accentColor}50`
            }}
          >
            <span>{isLast ? 'Commencer' : 'Suivant'}</span>
            {isLast ? <Sparkles className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

// === Helper sub-components ===

const TowerLine: React.FC<{ icon: React.ReactNode; name: string; color: string; desc: string }> = ({ icon, name, color, desc }) => (
  <div className={`rounded-xl border p-2.5 flex items-start gap-2.5 ${color}`}>
    <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="min-w-0">
      <div className="text-xs font-['Cinzel'] font-bold text-slate-100 leading-tight">{name}</div>
      <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{desc}</p>
    </div>
  </div>
);

const SpellLine: React.FC<{ kbd: string; icon: React.ReactNode; name: string; desc: string }> = ({ kbd, icon, name, desc }) => (
  <div className="bg-slate-950/80 border border-slate-700 rounded-xl p-2.5 flex items-start gap-2.5">
    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-['Cinzel'] font-bold text-slate-100">{name}</span>
        <kbd className="keyboard-only text-[10px] bg-slate-800 border border-slate-600 text-slate-300 px-1.5 py-0.5 rounded font-mono">{kbd}</kbd>
      </div>
      <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{desc}</p>
    </div>
  </div>
);
