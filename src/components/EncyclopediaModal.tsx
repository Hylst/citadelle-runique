import React, { useState } from 'react';
import { X, BookOpen, Shield, Flame, Snowflake, Zap, ShieldAlert, Sparkles, AlertTriangle, Cpu, GraduationCap } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface EncyclopediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReplayTutorial?: () => void;
}

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({ isOpen, onClose, onReplayTutorial }) => {
  const [activeTab, setActiveTab] = useState<'towers' | 'enemies' | 'mechanics' | 'spells'>('towers');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fade-in select-none">
      <div role="dialog" aria-modal="true" aria-labelledby="encyclopedia-title" className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border-2 border-amber-500/60 rounded-3xl p-6 sm:p-8 shadow-[0_0_60px_rgba(245,158,11,0.3)] text-slate-100 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-2 border-amber-500/40 rounded-2xl text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]">
              <BookOpen className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <h2 id="encyclopedia-title" className="font-['Cinzel'] font-black text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 tracking-wider">
                CODEX MAGICA : ARCHIVES TELLURIQUES
              </h2>
              <p className="text-xs text-slate-400 font-medium tracking-wide flex items-center gap-2">
                <span>Encyclopédie Tactique et Bestiaire</span>
                <span className="text-amber-400">•</span>
                <span className="text-cyan-300">Créateur : <strong className="text-amber-400 font-bold">Hylst - Geoffroy</strong> avec l&apos;aide d&apos;une IA. Graphismes générés par IA.</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onReplayTutorial && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onReplayTutorial();
                }}
                aria-label="Rejouer le tutoriel de bienvenue"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-3 py-2 sm:py-3 bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 hover:text-amber-200 rounded-xl sm:rounded-2xl transition-all cursor-pointer active:scale-95 text-xs sm:text-sm font-semibold"
                title="Rejouer le tutoriel de bienvenue"
              >
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                <span className="hidden sm:inline">Tutoriel</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Fermer l'encyclopédie"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-400 transition-all hover:bg-slate-700 hover:text-white sm:h-12 sm:w-12 sm:rounded-2xl cursor-pointer active:scale-95"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 mt-5 border-b border-slate-800 pb-3 shrink-0">
          <TabButton
            active={activeTab === 'towers'}
            onClick={() => setActiveTab('towers')}
            label="Tours Magiques"
            icon={<Shield className="w-4 h-4" />}
          />
          <TabButton
            active={activeTab === 'enemies'}
            onClick={() => setActiveTab('enemies')}
            label="Bestiaire Géométrique"
            icon={<Cpu className="w-4 h-4" />}
          />
          <TabButton
            active={activeTab === 'mechanics'}
            onClick={() => setActiveTab('mechanics')}
            label="Reliques & Gravats"
            icon={<AlertTriangle className="w-4 h-4" />}
          />
          <TabButton
            active={activeTab === 'spells'}
            onClick={() => setActiveTab('spells')}
            label="Sortilèges Divins"
            icon={<Sparkles className="w-4 h-4" />}
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto mt-6 pr-2 flex flex-col gap-5 text-sm leading-relaxed" tabIndex={0} role="region" aria-label="Contenu de l'encyclopédie">
          
          {activeTab === 'towers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card 
                title="Spire de Feu"
                subtitle="Dégâts de zone & Combustion"
                icon={<Flame className="w-6 h-6 text-orange-500" />}
                color="border-orange-500/50 bg-orange-950/25"
                content="Lance des boules de magma concentré qui explosent sur les groupes d'ennemis. Inflige un effet de brûlure continue pendant 3 secondes. Indispensable aux carrefours fréquentés."
              />
              <Card 
                title="Cristal Glaciaire"
                subtitle="Ralentissement de Zone (50%)"
                icon={<Snowflake className="w-6 h-6 text-cyan-400" />}
                color="border-cyan-500/50 bg-cyan-950/25"
                content="Tire un faisceau de givre instantané. Chaque impact fige la cible et les ennemis adjacents, réduisant leur vitesse de déplacement de 50%. Permet à vos tours destructrices de multiplier leurs frappes."
              />
              <Card 
                title="Obélisque de Foudre"
                subtitle="Chaîne d'éclairs à Longue Portée"
                icon={<Zap className="w-6 h-6 text-purple-400" />}
                color="border-purple-500/50 bg-purple-950/25"
                content="Foudroie instantanément une cible et ricoche sur deux autres monstres proches. Sa portée exceptionnelle lui permet de couvrir une vaste surface de la grille hexagonale."
              />
              <Card 
                title="Pilier Tellurique"
                subtitle="Brise-Armure & Frappe Lourde"
                icon={<ShieldAlert className="w-6 h-6 text-emerald-400" />}
                color="border-emerald-500/50 bg-emerald-950/25"
                content="Propulse une masse concentrée d'émeraude tellurique. Inflige de lourds dégâts bruts et pulvérise l'armure de la cible (+25% de dégâts supplémentaires subis par le monstre provenant de toutes les armes)."
              />
              <Card 
                title="Autel de Transcendance"
                subtitle="Aura Sacrée de Résonance"
                icon={<Sparkles className="w-6 h-6 text-amber-400" />}
                color="border-amber-500/50 bg-amber-950/25 md:col-span-2"
                content="Ne possède aucune attaque propre. Au contraire, il pulse un flux tellurique qui confère +25% de vitesse d'attaque et +15% de portée à toutes les tours qui y sont adjacentes. Combinez-le avec vos Spires les plus évoluées !"
              />
            </div>
          )}

          {activeTab === 'enemies' && (
            <div className="flex flex-col gap-4">
              <EnemyCard 
                name="Gobelin Véloce (Triangle)"
                shape="Triangle Émeraude"
                speed="Très Rapide"
                hp="Faible"
                details="Se déplace en groupes denses. Sa rapidité fulgurante peut submerger une défense inadaptée. Ralentissez-le avec des Cristaux Glaciaires."
                badgeColor="bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              />
              <EnemyCard 
                name="Orque Fantassin (Pentagone)"
                shape="Pentagone Robuste"
                speed="Modéré"
                hp="Élevé"
                details="L'épine dorsale des invasions. Possède une importante réserve de vie. Utilisez les Piliers Telluriques pour briser sa cuirasse."
                badgeColor="bg-orange-500/20 text-orange-300 border-orange-500/40"
              />
              <EnemyCard 
                name="Spectre Voleur d'Âmes (Étoile)"
                shape="Étoile Violette"
                speed="Rapide"
                hp="Moyen"
                details="Entouré d'un bouclier magique tellurique qui absorbe entièrement les 2 premières attaques subies ! Utilisez la Foudre pour consommer ses boucliers rapidement."
                badgeColor="bg-purple-500/20 text-purple-300 border-purple-500/40"
              />
              <EnemyCard 
                name="Golem de Granit (Octagone)"
                shape="Colosse de Pierre"
                speed="Très Lent"
                hp="Gargantuesque"
                details="Une machine de siège implacable. À sa destruction, l'énergie tellurique résiduelle le scinde en deux Golemites plus rapides !"
                badgeColor="bg-amber-700/20 text-amber-300 border-amber-700/40"
              />
              <EnemyCard 
                name="Seigneur Tellurique (Boss Couronné)"
                shape="Polygone Couronné Suprême"
                speed="Lent"
                hp="Suprême"
                details="Commandant absolu des failles. Exige une concentration de feu totale et l'usage opportun de vos Frappes de Météore."
                badgeColor="bg-red-500/20 text-red-300 border-red-500/40"
              />
            </div>
          )}

          {activeTab === 'mechanics' && (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-950 p-5 rounded-3xl border-2 border-slate-800 shadow-sm">
                <h3 className="font-['Cinzel'] font-bold text-amber-400 text-lg sm:text-xl mb-2">
                  L&apos;art de la Mazarisation (Mazing)
                </h3>
                <p className="text-slate-300 leading-relaxed mb-4">
                  Les monstres cherchent en permanence le chemin le plus court entre le portail d&apos;apparition et le château à travers la grille hexagonale. Vos tours agissent comme des murs infranchissables. 
                  En bâtissant intelligemment vos tours, vous forcez les hordes à parcourir un immense labyrinthe naturel sous le feu croisé de vos armes magiques.
                </p>
                <div className="bg-amber-500/10 border border-amber-500/40 p-4 rounded-2xl text-amber-200 text-xs font-semibold flex items-center gap-2.5">
                  <span className="text-lg">⚠️</span>
                  <span>Note Cruciale : Les flux magiques refusent la stagnation. Il est impossible de placer une tour si sa présence venait à couper l&apos;intégralité des routes vers la Citadelle.</span>
                </div>
              </div>

              {/* Environmental Hazard Mechanics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950 p-5 rounded-3xl border border-red-500/40 flex flex-col gap-2">
                  <span className="text-base font-bold text-red-400 flex items-center gap-2"><span>🔥</span> Fleuves de Magma</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Des dalles de pierre fracturées libérant du magma. Tout ennemi traversant une case de lave subit des dégâts continus élevés.
                  </p>
                </div>
                <div className="bg-slate-950 p-5 rounded-3xl border border-cyan-500/40 flex flex-col gap-2">
                  <span className="text-base font-bold text-cyan-400 flex items-center gap-2"><span>❄️</span> Plaques Glaciaires</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Des dalles gelées d&apos;ambiance. Les monstres y perdent automatiquement 35% de leur vitesse de déplacement normale.
                  </p>
                </div>
                <div className="bg-slate-950 p-5 rounded-3xl border border-purple-500/40 flex flex-col gap-2">
                  <span className="text-base font-bold text-purple-400 flex items-center gap-2"><span>💎</span> Cristaux de Mana</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Des formations naturelles telluriques qui purifient et génèrent de l&apos;énergie magique pour votre réserve de Mana.
                  </p>
                </div>
              </div>

              <div className="bg-slate-950 p-5 rounded-3xl border-2 border-slate-800 shadow-sm">
                <h3 className="font-['Cinzel'] font-bold text-purple-400 text-lg sm:text-xl mb-2">
                  Le Directeur Tellurique (Rubble Vectors)
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  Avant chaque nouvelle onde, l&apos;arène réagit aux perturbations magiques. Le Directeur Algorithmique obstrue de façon imprévisible certaines tuiles vides avec des <strong className="text-purple-300">Gravats de Pierre Fissurés</strong>. 
                  Cette dynamique vous oblige à redéfinir sans cesse votre plan de mazarisation et à faire preuve de souplesse tactique.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'spells' && (
            <div className="flex flex-col gap-4">
              <Card 
                title="Frappe de Météore (Raccourci : Clavier 1)"
                subtitle="Coût : 50 Mana • Raccourci 1"
                icon={<Flame className="w-6 h-6 text-orange-400" />}
                color="border-orange-500/50 bg-orange-950/25"
                content="Invoque un astre de feu qui s'écrase sur la case de votre choix. Les dégâts massifs anéantissent instantanément la plupart des monstres situés dans son rayon d'impact. Désintègre également les obstacles de gravats !"
              />
              <Card 
                title="Blizzard Astral (Raccourci : Clavier 2)"
                subtitle="Coût : 60 Mana • Raccourci 2"
                icon={<Snowflake className="w-6 h-6 text-cyan-400" />}
                color="border-cyan-500/50 bg-cyan-950/25"
                content="Un froid cosmique gèle sur place la totalité des monstres présents dans l'arène pendant 4.5 secondes. Offre un répit salvateur en cas de brèche imprévue dans votre défense tactique."
              />
              <Card 
                title="Renfort Tellurique & Surcharge (Raccourci : Clavier 3)"
                subtitle="Coût : 40 Mana • Raccourci 3"
                icon={<Sparkles className="w-6 h-6 text-purple-400" />}
                color="border-purple-500/50 bg-purple-950/25"
                content="Restaure instantanément +15 points de vie à la Citadelle et fait entrer l'ensemble de vos structures magiques en hyper-résonance, doublant leur cadence de tir pendant 8 secondes."
              />
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-center text-xs text-slate-400 font-mono flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Citadelle Runique • Créateur : Hylst - Geoffroy (avec l&apos;aide d&apos;une IA) • Graphismes générés par IA</span>
        </div>

      </div>
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode }> = ({ active, onClick, label, icon }) => (
  <button
    type="button"
    onClick={() => {
      soundEngine.playClick();
      onClick();
    }}
    className={`inline-flex min-h-11 items-center justify-center gap-2 px-4 py-3 rounded-2xl font-['Cinzel'] font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
      active 
        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.5)] scale-105' 
        : 'bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const Card: React.FC<{ title: string; subtitle: string; icon: React.ReactNode; color: string; content: string }> = ({ title, subtitle, icon, color, content }) => (
  <div className={`p-5 rounded-3xl border-2 ${color} flex flex-col gap-2.5 shadow-sm`}>
    <div className="flex items-center gap-3">
      <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 shadow-inner">
        {icon}
      </div>
      <div>
        <h3 className="font-['Cinzel'] font-black text-base sm:text-lg text-slate-100">{title}</h3>
        <span className="text-xs font-mono text-amber-400 font-semibold">{subtitle}</span>
      </div>
    </div>
    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mt-1">
      {content}
    </p>
  </div>
);

const EnemyCard: React.FC<{ name: string; shape: string; speed: string; hp: string; details: string; badgeColor: string }> = ({ name, shape, speed, hp, details, badgeColor }) => (
  <div className="bg-slate-950 p-5 rounded-3xl border-2 border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex flex-col gap-1 max-w-xl">
      <div className="flex items-center gap-2">
        <h3 className="font-['Cinzel'] font-bold text-base sm:text-lg text-slate-100">{name}</h3>
        <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${badgeColor}`}>
          {shape}
        </span>
      </div>
      <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mt-1">
        {details}
      </p>
    </div>
    <div className="flex sm:flex-col gap-3 font-mono text-xs shrink-0 bg-slate-900 p-3.5 rounded-2xl border border-slate-800 shadow-inner">
      <div>Vitesse : <strong className="text-cyan-400">{speed}</strong></div>
      <div>Endurance : <strong className="text-amber-400">{hp}</strong></div>
    </div>
  </div>
);
