import { LevelConfig, HexCoord } from '../types';
import { generateHoneycombGrid } from './hex';

export const KINGDOM_LEVELS: LevelConfig[] = [
  {
    id: 'level_1',
    levelNumber: 1,
    name: 'Prairies d\'Émeraude',
    subtitle: 'Niveau 1 - Calme & Équilibré',
    description: 'Une vallée verdoyante idéale pour apprendre la mazarisation et maîtriser les flux telluriques fondamentaux.',
    lore: 'Les vastes plaines émeraude autrefois pacifiées sont aujourd\'hui assaillies par les premières éclairs de la corruption tellurique. Un terrain idéal pour tester les fondamentaux tactiques.',
    difficultyTier: 'novice',
    emoji: '🌿',
    palette: {
      bg: '#020617',
      gridLine: '#1e293b40',
      tileBase: '#1e293b',
      tileHover: '#22d3ee',
      accent: '#10b981'
    },
    gridRadius: 6,
    initGold: 300,
    initCastleHp: 100,
    prePlacedRubbleCount: 1,
    environmentalTiles: {
      manaCrystal: [{ q: -2, r: 4 }, { q: 2, r: -4 }]
    },
    waves: [
      { waveNumber: 1, title: 'Avant-Garde Gobeline', directorAction: { addRubbleCount: 1, message: 'Le Directeur tellurique place un rocher d\'obstacle.' }, enemies: [{ type: 'goblin', count: 8, spawnInterval: 1.4 }], goldBonus: 75 },
      { waveNumber: 2, title: 'Infanterie des Orques', directorAction: { addRubbleCount: 1, message: 'Nouveaux gravats. Formez votre labyrinthe !' }, enemies: [{ type: 'goblin', count: 4, spawnInterval: 1.0 }, { type: 'orc', count: 6, spawnInterval: 2.0 }], goldBonus: 90 },
      { waveNumber: 3, title: 'Essaim Véloce', directorAction: { addRubbleCount: 1, message: 'Une faille bloque un passage au sud.' }, enemies: [{ type: 'goblin', count: 16, spawnInterval: 0.7, speedMultiplier: 1.2 }], goldBonus: 120 },
      { waveNumber: 4, title: 'Spectres Voleurs d\'Âmes', directorAction: { addRubbleCount: 2, message: 'Le Directeur place deux vecteurs de gravats rituels !' }, enemies: [{ type: 'orc', count: 6, spawnInterval: 1.8 }, { type: 'wraith', count: 5, spawnInterval: 2.2 }], goldBonus: 140 },
      { waveNumber: 5, title: 'Titan de Granit (Boss du Royaume)', directorAction: { addRubbleCount: 0, message: 'Le Golem Colosse approche. Préparez vos frappes de Météore !' }, enemies: [{ type: 'golem', count: 1, spawnInterval: 3.0 }, { type: 'wraith', count: 6, spawnInterval: 1.5 }], goldBonus: 200 }
    ],
    unlockedByDefault: true
  },
  {
    id: 'level_2',
    levelNumber: 2,
    name: 'Col de Magma',
    subtitle: 'Niveau 2 - Failles Volcaniques',
    description: 'Une crevasse instable traversée de fleuves de lave ardente. Les monstres y sont plus résistants.',
    lore: 'Les entrailles de la terre se sont ouvertes, libérant un flux de lave purificatrice. Les monstres gagnent de la résistance dans cette chaleur torride, mais vos flammes y trouveront un terrain favorable.',
    difficultyTier: 'aventurier',
    emoji: '🌋',
    palette: {
      bg: '#180202',
      gridLine: '#7f1d1d40',
      tileBase: '#2c1212',
      tileHover: '#f97316',
      accent: '#ef4444'
    },
    gridRadius: 6,
    initGold: 325,
    initCastleHp: 100,
    prePlacedRubbleCount: 3,
    environmentalTiles: {
      magma: [{ q: 0, r: -2 }, { q: 0, r: -1 }, { q: 0, r: 1 }, { q: 0, r: 2 }, { q: 1, r: -3 }, { q: -1, r: 3 }],
      manaCrystal: [{ q: -3, r: 0 }]
    },
    waves: [
      { waveNumber: 1, title: 'Horde de Braise', directorAction: { addRubbleCount: 1, message: 'Éruption tellurique imminente.' }, enemies: [{ type: 'orc', count: 8, spawnInterval: 1.5, hpMultiplier: 1.15 }], goldBonus: 100 },
      { waveNumber: 2, title: 'Ombres Enflammées', directorAction: { addRubbleCount: 1, message: 'La lave obstrue les dalles en ardoise.' }, enemies: [{ type: 'wraith', count: 8, spawnInterval: 1.8 }, { type: 'goblin', count: 10, spawnInterval: 0.8 }], goldBonus: 130 },
      { waveNumber: 3, title: 'Jumeaux de Magma', directorAction: { addRubbleCount: 2, message: 'Deux Golems émergent des profondeurs.' }, enemies: [{ type: 'golem', count: 2, spawnInterval: 4.0 }, { type: 'orc', count: 6, spawnInterval: 2.0 }], goldBonus: 180 },
      { waveNumber: 4, title: 'Raid Pyromane', directorAction: { addRubbleCount: 1, message: 'Concentration de monstres véloces.' }, enemies: [{ type: 'goblin', count: 24, spawnInterval: 0.5, speedMultiplier: 1.3 }], goldBonus: 160 },
      { waveNumber: 5, title: 'Seigneur Tellurique Couronné', directorAction: { addRubbleCount: 0, message: 'Le Boss Pyromancien est ici ! Doublez votre vitesse d\'attaque !' }, enemies: [{ type: 'boss', count: 1, spawnInterval: 2.0 }, { type: 'orc', count: 10, spawnInterval: 2.0, hpMultiplier: 1.25 }], goldBonus: 300 }
    ]
  },
  {
    id: 'level_3',
    levelNumber: 3,
    name: 'Nécropole de Givre',
    subtitle: 'Niveau 3 - Tempêtes Perlées',
    description: 'Une ancienne forteresse prisonnière des glaces éternelles. Utilisez les cristaux de mana pour incanter de puissants sorts.',
    lore: 'Au cœur de la cité fantôme, les flammes des âmes perdues ont été remplacées par un froid mordant. Les cristaux de mana répandus sur le sol offrent une source inestimable pour alimenter vos pouvoirs arciques.',
    difficultyTier: 'aventurier',
    emoji: '❄️',
    palette: {
      bg: '#081421',
      gridLine: '#0369a140',
      tileBase: '#102a43',
      tileHover: '#38bdf8',
      accent: '#06b6d4'
    },
    gridRadius: 7,
    initGold: 350,
    initCastleHp: 110,
    prePlacedRubbleCount: 5,
    environmentalTiles: {
      ice: [{ q: -2, r: 2 }, { q: -1, r: 2 }, { q: 0, r: 2 }, { q: 1, r: 1 }, { q: 2, r: 0 }],
      manaCrystal: [{ q: -4, r: 4 }, { q: 0, r: -4 }, { q: 4, r: -4 }]
    },
    waves: [
      { waveNumber: 1, title: 'Marche Givrée', directorAction: { addRubbleCount: 2, message: 'Le blizzard congèle de nouvelles tuiles.' }, enemies: [{ type: 'wraith', count: 10, spawnInterval: 1.5, hpMultiplier: 1.2 }], goldBonus: 120 },
      { waveNumber: 2, title: 'Avalanche d\'Orques', directorAction: { addRubbleCount: 2, message: 'Resserrez votre labyrinthe !' }, enemies: [{ type: 'orc', count: 15, spawnInterval: 1.2, hpMultiplier: 1.3 }], goldBonus: 150 },
      { waveNumber: 3, title: 'Frénésie Glaciale', directorAction: { addRubbleCount: 2, message: 'Les monstres glissent à vive allure.' }, enemies: [{ type: 'goblin', count: 30, spawnInterval: 0.4, speedMultiplier: 1.35 }], goldBonus: 190 },
      { waveNumber: 4, title: 'Division Sismique Glaciaire', directorAction: { addRubbleCount: 1, message: 'Colosses de siège à l\'horizon.' }, enemies: [{ type: 'golem', count: 3, spawnInterval: 3.5, hpMultiplier: 1.3 }, { type: 'wraith', count: 8, spawnInterval: 2.0 }], goldBonus: 220 },
      { waveNumber: 5, title: 'Archiliche de Givre (Boss)', directorAction: { addRubbleCount: 0, message: 'Anéantissez l\'Archiliche et sa cour ésotérique !' }, enemies: [{ type: 'boss', count: 1, spawnInterval: 1.0, hpMultiplier: 1.4 }, { type: 'golem', count: 2, spawnInterval: 4.0 }, { type: 'wraith', count: 12, spawnInterval: 1.5 }], goldBonus: 400 }
    ]
  },
  {
    id: 'level_4',
    levelNumber: 4,
    name: 'Labyrinthe des Tempêtes',
    subtitle: 'Niveau 4 - Foudre & Monolithes',
    description: 'Une plateforme suspendue dans le vide cosmique. De nombreux débris et rochers entravent déjà le terrain.',
    lore: 'Un sanctuaire suspendu au-dessus du néant, traversé par des vents d\'énergie pure. Les monolithes anciens résistent à la corruption, mais les failles du chaos se multiplient avec chaque vague.',
    difficultyTier: 'expert',
    emoji: '⚡',
    palette: {
      bg: '#140826',
      gridLine: '#6b21a840',
      tileBase: '#2e1065',
      tileHover: '#c084fc',
      accent: '#a855f7'
    },
    gridRadius: 7,
    initGold: 400,
    initCastleHp: 120,
    prePlacedRubbleCount: 8,
    environmentalTiles: {
      manaCrystal: [{ q: -5, r: 0 }, { q: 0, r: -5 }, { q: 5, r: -5 }]
    },
    waves: [
      { waveNumber: 1, title: 'Éclairs Vivants', directorAction: { addRubbleCount: 2, message: 'Instabilité magique suprême.' }, enemies: [{ type: 'goblin', count: 20, spawnInterval: 0.6, speedMultiplier: 1.4 }], goldBonus: 150 },
      { waveNumber: 2, title: 'Bataillon Cuirassé', directorAction: { addRubbleCount: 2, message: 'Utilisez vos Piliers de Terre pour briser les armures.' }, enemies: [{ type: 'orc', count: 20, spawnInterval: 1.1, hpMultiplier: 1.4 }], goldBonus: 180 },
      { waveNumber: 3, title: 'Cour des Esprits', directorAction: { addRubbleCount: 3, message: 'Spectres à bouclier d\'énergie denses.' }, enemies: [{ type: 'wraith', count: 18, spawnInterval: 1.2, hpMultiplier: 1.4 }, { type: 'goblin', count: 15, spawnInterval: 0.7 }], goldBonus: 240 },
      { waveNumber: 4, title: 'Quatuor de Monolithes', directorAction: { addRubbleCount: 2, message: 'Quatre Golems géants marchent vers la Citadelle.' }, enemies: [{ type: 'golem', count: 4, spawnInterval: 3.5, hpMultiplier: 1.4 }], goldBonus: 280 },
      { waveNumber: 5, title: 'Le Conquérant de l\'Astral (Boss)', directorAction: { addRubbleCount: 0, message: 'Repoussez l\'entité foudroyante suprême !' }, enemies: [{ type: 'boss', count: 2, spawnInterval: 6.0, hpMultiplier: 1.5 }, { type: 'wraith', count: 16, spawnInterval: 1.5 }], goldBonus: 500 }
    ]
  },
  {
    id: 'level_5',
    levelNumber: 5,
    name: 'Marais Toxiques d\'Acidalia',
    subtitle: 'Niveau 5 - Cuves Empoisonnées',
    description: 'Un marécage suffocant où des flaques d\'acide mortel rongent la pierre et la chair. Le poison y affaiblit jusqu\'aux plus vaillants.',
    lore: 'Autrefois jardin alchimique des anciens mages, ce marais est devenu une fosse d\'acide vivant. Les vapeurs toxiques aveuglent les sens et chaque bulle qui crève pourrait être votre dernière.',
    difficultyTier: 'expert',
    emoji: '☠️',
    palette: {
      bg: '#0a1408',
      gridLine: '#3f621240',
      tileBase: '#14240f',
      tileHover: '#84cc16',
      accent: '#a3e635'
    },
    gridRadius: 7,
    initGold: 425,
    initCastleHp: 115,
    prePlacedRubbleCount: 6,
    environmentalTiles: {
      magma: [{ q: -3, r: 3 }, { q: 3, r: -3 }, { q: -1, r: 2 }, { q: 1, r: -2 }],
      manaCrystal: [{ q: -4, r: 2 }, { q: 4, r: -2 }]
    },
    waves: [
      { waveNumber: 1, title: 'Nuée Corrosive', directorAction: { addRubbleCount: 2, message: 'L\'acide ronge de nouvelles dalles.' }, enemies: [{ type: 'goblin', count: 18, spawnInterval: 0.6, speedMultiplier: 1.3, hpMultiplier: 1.2 }], goldBonus: 160 },
      { waveNumber: 2, title: 'Cohorte Putride', directorAction: { addRubbleCount: 2, message: 'Les orques vomis par le marais sont coriaces.' }, enemies: [{ type: 'orc', count: 18, spawnInterval: 1.1, hpMultiplier: 1.45 }], goldBonus: 200 },
      { waveNumber: 3, title: 'Spectres Vénéneux', directorAction: { addRubbleCount: 3, message: 'Des spectres imprégnés de venin serpentent.' }, enemies: [{ type: 'wraith', count: 20, spawnInterval: 1.0, hpMultiplier: 1.45 }, { type: 'goblin', count: 12, spawnInterval: 0.7 }], goldBonus: 250 },
      { waveNumber: 4, title: 'Colosses de Bourbe', directorAction: { addRubbleCount: 2, message: 'Des golems surgissent des cuves toxiques.' }, enemies: [{ type: 'golem', count: 4, spawnInterval: 3.5, hpMultiplier: 1.45 }], goldBonus: 300 },
      { waveNumber: 5, title: 'La Mère des Marais (Boss)', directorAction: { addRubbleCount: 0, message: 'La créature primordiale s\'éveille dans un glouglou mortel !' }, enemies: [{ type: 'boss', count: 2, spawnInterval: 5.5, hpMultiplier: 1.55 }, { type: 'wraith', count: 18, spawnInterval: 1.4 }, { type: 'golem', count: 2, spawnInterval: 4.5, hpMultiplier: 1.4 }], goldBonus: 550 }
    ]
  },
  {
    id: 'level_6',
    levelNumber: 6,
    name: 'Désert de Cendres',
    subtitle: 'Niveau 6 - Sables Éternels',
    description: 'Une étendue de cendres ardentes où la chaleur distord la vue et où des tempêtes de sable cachent l\'approche des monstres.',
    lore: 'Le Royaume des Cendres fut jadis un empire doré, consumé par l\'orgueil de ses rois-sorciers. Désormais, seuls les morts-vivants de sable et les golems de basalte parcourent ses dunes infinis.',
    difficultyTier: 'maître',
    emoji: '🏜️',
    palette: {
      bg: '#1a1108',
      gridLine: '#92400e40',
      tileBase: '#2a1d0c',
      tileHover: '#fbbf24',
      accent: '#f59e0b'
    },
    gridRadius: 8,
    initGold: 475,
    initCastleHp: 130,
    prePlacedRubbleCount: 10,
    environmentalTiles: {
      magma: [{ q: 0, r: -3 }, { q: 0, r: 3 }, { q: -3, r: 0 }, { q: 3, r: -3 }],
      manaCrystal: [{ q: -6, r: 3 }, { q: 6, r: -3 }]
    },
    waves: [
      { waveNumber: 1, title: 'Caravane des Maudits', directorAction: { addRubbleCount: 3, message: 'Le sable engloutit de nouvelles dalles.' }, enemies: [{ type: 'orc', count: 22, spawnInterval: 0.9, hpMultiplier: 1.5 }, { type: 'goblin', count: 20, spawnInterval: 0.5, speedMultiplier: 1.4 }], goldBonus: 240 },
      { waveNumber: 2, title: 'Mirage Ésotérique', directorAction: { addRubbleCount: 3, message: 'Les spectres dansent dans la chaleur.' }, enemies: [{ type: 'wraith', count: 22, spawnInterval: 1.0, hpMultiplier: 1.5 }, { type: 'orc', count: 14, spawnInterval: 1.4, hpMultiplier: 1.4 }], goldBonus: 280 },
      { waveNumber: 3, title: 'Tempête de Sable', directorAction: { addRubbleCount: 3, message: 'Une nuée aveuglante fonce sur la Citadelle !' }, enemies: [{ type: 'goblin', count: 40, spawnInterval: 0.3, speedMultiplier: 1.5, hpMultiplier: 1.2 }], goldBonus: 320 },
      { waveNumber: 4, title: 'Les Golems de Basalte', directorAction: { addRubbleCount: 2, message: 'Cinq colosses de pierre noire marchent.' }, enemies: [{ type: 'golem', count: 6, spawnInterval: 3.0, hpMultiplier: 1.55 }], goldBonus: 380 },
      { waveNumber: 5, title: 'Le Pharaon de Cendres (Boss)', directorAction: { addRubbleCount: 0, message: 'Le roi-sorcier ressuscité commande ses légions de cendre !' }, enemies: [{ type: 'boss', count: 2, spawnInterval: 6.0, hpMultiplier: 1.7 }, { type: 'golem', count: 3, spawnInterval: 4.0, hpMultiplier: 1.5 }, { type: 'wraith', count: 16, spawnInterval: 1.3, hpMultiplier: 1.5 }], goldBonus: 700 }
    ]
  },
  {
    id: 'level_7',
    levelNumber: 7,
    name: 'Crypte des Âmes Damnées',
    subtitle: 'Niveau 7 - Catacombes Vivantes',
    description: 'Des catacombes sans fin où les âmes des défunts se sont agglomérées en horreurs spectrales. La mort elle-même y a élu domicile.',
    lore: 'Nul n\'entre dans la Crypte sans en perdre un fragment de son âme. Les murs respirent, les torches pleurent, et les spectres y sont si denses que l\'air lui-même devient hostile.',
    difficultyTier: 'maître',
    emoji: '💀',
    palette: {
      bg: '#0c0c14',
      gridLine: '#47556940',
      tileBase: '#181828',
      tileHover: '#94a3b8',
      accent: '#8b5cf6'
    },
    gridRadius: 8,
    initGold: 525,
    initCastleHp: 140,
    prePlacedRubbleCount: 12,
    environmentalTiles: {
      ice: [{ q: -2, r: 3 }, { q: 2, r: -3 }, { q: -3, r: 2 }],
      manaCrystal: [{ q: -6, r: 6 }, { q: 0, r: -6 }, { q: 6, r: -6 }]
    },
    waves: [
      { waveNumber: 1, title: 'Le Cortège Funèbre', directorAction: { addRubbleCount: 3, message: 'Les ossements forment de nouveaux murs.' }, enemies: [{ type: 'wraith', count: 28, spawnInterval: 0.8, hpMultiplier: 1.55 }], goldBonus: 280 },
      { waveNumber: 2, title: 'La Garde d\'Os', directorAction: { addRubbleCount: 3, message: 'Une légion d\'orques ressuscités.' }, enemies: [{ type: 'orc', count: 26, spawnInterval: 0.9, hpMultiplier: 1.6 }, { type: 'goblin', count: 18, spawnInterval: 0.6, speedMultiplier: 1.4 }], goldBonus: 320 },
      { waveNumber: 3, title: 'Les Piliers de Crânes', directorAction: { addRubbleCount: 4, message: 'Des golets assemblés en titans d\'os.' }, enemies: [{ type: 'golem', count: 5, spawnInterval: 3.2, hpMultiplier: 1.6 }, { type: 'wraith', count: 14, spawnInterval: 1.3 }], goldBonus: 400 },
      { waveNumber: 4, title: 'Hurlement Spectral', directorAction: { addRubbleCount: 3, message: 'Les âmes se déchaînent en une nuée féroce.' }, enemies: [{ type: 'goblin', count: 50, spawnInterval: 0.25, speedMultiplier: 1.55, hpMultiplier: 1.2 }, { type: 'wraith', count: 16, spawnInterval: 1.1, hpMultiplier: 1.5 }], goldBonus: 450 },
      { waveNumber: 5, title: 'Le Roi Liche (Boss)', directorAction: { addRubbleCount: 0, message: 'Le souverain des morts commande sa dernière croisade !' }, enemies: [{ type: 'boss', count: 3, spawnInterval: 5.0, hpMultiplier: 1.75 }, { type: 'golem', count: 4, spawnInterval: 4.0, hpMultiplier: 1.55 }, { type: 'wraith', count: 20, spawnInterval: 1.2, hpMultiplier: 1.6 }], goldBonus: 850 }
    ]
  },
  {
    id: 'level_8',
    levelNumber: 8,
    name: 'Trône de l\'Éclipse',
    subtitle: 'Niveau 8 - Épreuve Ultime Légendaire',
    description: 'Le cœur absolu de la corruption magique. Les lois de l\'univers s\'effondrent ici dans un déchaînement apocalyptique de toute la puissance du chaos.',
    lore: 'Au-delà de tous les royaumes gît le Trône de l\'Éclipse, là où la corruption a pris racine. Affronter ce lieu, c\'est défier les dieux eux-mêmes. Que les étoiles vous protègent, car nul espoir ne subsiste sans génie tactique absolu.',
    difficultyTier: 'légende',
    emoji: '👑',
    palette: {
      bg: '#050505',
      gridLine: '#b91c1c40',
      tileBase: '#1c1917',
      tileHover: '#f43f5e',
      accent: '#e11d48'
    },
    gridRadius: 8,
    initGold: 600,
    initCastleHp: 160,
    prePlacedRubbleCount: 14,
    environmentalTiles: {
      magma: [{ q: -2, r: 0 }, { q: -2, r: 1 }, { q: 2, r: -1 }, { q: 2, r: 0 }],
      ice: [{ q: 0, r: -3 }, { q: 0, r: 3 }],
      manaCrystal: [{ q: -6, r: 6 }, { q: 0, r: -6 }, { q: 6, r: -6 }]
    },
    waves: [
      { waveNumber: 1, title: 'Légion de l\'Apocalypse', directorAction: { addRubbleCount: 4, message: 'Les gravats chaotiques se multiplient.' }, enemies: [{ type: 'orc', count: 26, spawnInterval: 0.85, hpMultiplier: 1.7 }, { type: 'goblin', count: 26, spawnInterval: 0.45, speedMultiplier: 1.45 }], goldBonus: 320 },
      { waveNumber: 2, title: 'La Garde Prétorienne Spectrale', directorAction: { addRubbleCount: 4, message: 'Les élites de l\'éclipse avancent.' }, enemies: [{ type: 'wraith', count: 28, spawnInterval: 0.9, hpMultiplier: 1.65 }, { type: 'golem', count: 4, spawnInterval: 4.0, hpMultiplier: 1.6 }], goldBonus: 380 },
      { waveNumber: 3, title: 'Tempête Cataclysmique', directorAction: { addRubbleCount: 4, message: 'Incantez vos blizzards ou périssez !' }, enemies: [{ type: 'goblin', count: 60, spawnInterval: 0.22, speedMultiplier: 1.55, hpMultiplier: 1.25 }], goldBonus: 450 },
      { waveNumber: 4, title: 'L\'Éclipse des Huit Golems', directorAction: { addRubbleCount: 3, message: 'Huit colosses obscurs éclipsent l\'horizon.' }, enemies: [{ type: 'golem', count: 8, spawnInterval: 2.8, hpMultiplier: 1.7 }], goldBonus: 520 },
      { waveNumber: 5, title: 'L\'Empereur de l\'Éclipse & Sa Cour (Boss Ultime)', directorAction: { addRubbleCount: 0, message: 'La bataille finale pour l\'éternité de la Citadelle Runique !' }, enemies: [{ type: 'boss', count: 4, spawnInterval: 4.5, hpMultiplier: 2.0 }, { type: 'golem', count: 5, spawnInterval: 3.8, hpMultiplier: 1.7 }, { type: 'wraith', count: 24, spawnInterval: 1.0, hpMultiplier: 1.7 }], goldBonus: 1200 }
    ]
  }
];

export function generateLevelGrid(radius: number): HexCoord[] {
  return generateHoneycombGrid(radius);
}
