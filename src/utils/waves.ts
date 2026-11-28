import { WaveConfig, WaveEnemyConfig } from '../types';

export const CAMPAIGN_WAVES: WaveConfig[] = [
  {
    waveNumber: 1,
    title: 'Avant-Garde Gobeline',
    directorAction: { addRubbleCount: 1, message: 'Le Directeur tellurique obstrue un hexagone avec des gravats de pierre.' },
    enemies: [
      { type: 'goblin', count: 8, spawnInterval: 1.4 }
    ],
    goldBonus: 60
  },
  {
    waveNumber: 2,
    title: 'Infanterie des Orcs',
    directorAction: { addRubbleCount: 1, message: 'De nouveaux gravats apparaissent. Adaptez vos défenses !' },
    enemies: [
      { type: 'goblin', count: 4, spawnInterval: 1.0 },
      { type: 'orc', count: 6, spawnInterval: 2.0 }
    ],
    goldBonus: 80
  },
  {
    waveNumber: 3,
    title: 'Essaim Véloce',
    directorAction: { addRubbleCount: 1, message: 'Une faille bloque un passage clé au centre de l\'arène.' },
    enemies: [
      { type: 'goblin', count: 14, spawnInterval: 0.8, speedMultiplier: 1.15 }
    ],
    goldBonus: 95
  },
  {
    waveNumber: 4,
    title: 'Spectres Voleurs d\'Âmes',
    directorAction: { addRubbleCount: 2, message: 'Le Directeur place deux vecteurs de gravats rituels !' },
    enemies: [
      { type: 'orc', count: 5, spawnInterval: 1.8 },
      { type: 'wraith', count: 4, spawnInterval: 2.2 } // Wraiths have magical shields
    ],
    goldBonus: 110
  },
  {
    waveNumber: 5,
    title: 'Titan de Pierre (Mini-Boss)',
    directorAction: { addRubbleCount: 0, message: 'Le Golem de Granit approche. Il se divise en deux à sa destruction !' },
    enemies: [
      { type: 'golem', count: 1, spawnInterval: 3.0 },
      { type: 'goblin', count: 8, spawnInterval: 1.2 }
    ],
    goldBonus: 150
  },
  {
    waveNumber: 6,
    title: 'Raid Implacable',
    directorAction: { addRubbleCount: 2, message: 'Le terrain devient un labyrinthe naturel sous l\'action du Directeur.' },
    enemies: [
      { type: 'goblin', count: 12, spawnInterval: 0.7 },
      { type: 'wraith', count: 6, spawnInterval: 1.5 }
    ],
    goldBonus: 130
  },
  {
    waveNumber: 7,
    title: 'Légion Pourpre',
    directorAction: { addRubbleCount: 1, message: 'Renforcement tellurique des tuiles en ardoise.' },
    enemies: [
      { type: 'orc', count: 12, spawnInterval: 1.5, hpMultiplier: 1.25 }
    ],
    goldBonus: 140
  },
  {
    waveNumber: 8,
    title: 'Jumeaux Telluriques',
    directorAction: { addRubbleCount: 1, message: 'Deux Golems de siège font irruption du portail.' },
    enemies: [
      { type: 'golem', count: 2, spawnInterval: 4.5 },
      { type: 'orc', count: 6, spawnInterval: 2.0 }
    ],
    goldBonus: 180
  },
  {
    waveNumber: 9,
    title: 'Tempête Ésotérique',
    directorAction: { addRubbleCount: 2, message: 'Instabilité magique ! Le labyrinthe se complexifie.' },
    enemies: [
      { type: 'wraith', count: 10, spawnInterval: 1.2, speedMultiplier: 1.2 },
      { type: 'goblin', count: 15, spawnInterval: 0.6 }
    ],
    goldBonus: 200
  },
  {
    waveNumber: 10,
    title: 'Seigneur de la Citadelle (Boss)',
    directorAction: { addRubbleCount: 0, message: 'Le Seigneur Tellurique est ici. Utilisez vos sorts actifs avec sagesse !' },
    enemies: [
      { type: 'boss', count: 1, spawnInterval: 2.0 },
      { type: 'wraith', count: 6, spawnInterval: 3.0 },
      { type: 'orc', count: 8, spawnInterval: 2.5 }
    ],
    goldBonus: 300
  },
  {
    waveNumber: 11,
    title: 'Résurgence Chaotique',
    directorAction: { addRubbleCount: 1, message: 'Les forces ennemies s\'imprègnent d\'énergie runique.' },
    enemies: [
      { type: 'goblin', count: 22, spawnInterval: 0.5, hpMultiplier: 1.4 },
      { type: 'golem', count: 2, spawnInterval: 4.0, hpMultiplier: 1.3 }
    ],
    goldBonus: 240
  },
  {
    waveNumber: 12,
    title: 'Marche Périleuse',
    directorAction: { addRubbleCount: 2, message: 'Le Directeur tellurique resserre l\'étau.' },
    enemies: [
      { type: 'orc', count: 18, spawnInterval: 1.1, hpMultiplier: 1.5, speedMultiplier: 1.1 },
      { type: 'wraith', count: 8, spawnInterval: 2.0, hpMultiplier: 1.4 }
    ],
    goldBonus: 260
  },
  {
    waveNumber: 13,
    title: 'Division Sismique',
    directorAction: { addRubbleCount: 1, message: 'L\'arène tremble sous les pas des golems géants.' },
    enemies: [
      { type: 'golem', count: 4, spawnInterval: 3.5, hpMultiplier: 1.5 },
      { type: 'goblin', count: 16, spawnInterval: 0.8, speedMultiplier: 1.25 }
    ],
    goldBonus: 320
  },
  {
    waveNumber: 14,
    title: 'Éclipse Finale',
    directorAction: { addRubbleCount: 2, message: 'Les gravats atteignent leur concentration maximale.' },
    enemies: [
      { type: 'wraith', count: 16, spawnInterval: 1.0, hpMultiplier: 1.7 },
      { type: 'orc', count: 16, spawnInterval: 1.0, hpMultiplier: 1.7 }
    ],
    goldBonus: 350
  },
  {
    waveNumber: 15,
    title: 'Le Cataclysme (Victoire Suprême)',
    directorAction: { addRubbleCount: 0, message: 'Défendez la Citadelle Runique face à la cour suprême du chaos !' },
    enemies: [
      { type: 'boss', count: 2, spawnInterval: 7.0, hpMultiplier: 1.6 },
      { type: 'golem', count: 3, spawnInterval: 4.0, hpMultiplier: 1.6 },
      { type: 'wraith', count: 12, spawnInterval: 1.5, hpMultiplier: 1.6 }
    ],
    goldBonus: 500
  }
];

export function generateEndlessWave(waveNum: number): WaveConfig {
  const scale = Math.pow(1.15, waveNum - 15);
  const goblinCount = Math.floor(15 + (waveNum - 15) * 3);
  const orcCount = Math.floor(10 + (waveNum - 15) * 2);
  const wraithCount = Math.floor(6 + (waveNum - 15) * 1.5);
  const golemCount = Math.floor(2 + (waveNum - 15) * 0.5);
  const bossCount = waveNum % 5 === 0 ? Math.floor(1 + (waveNum - 15) / 5) : 0;

  const enemies: WaveEnemyConfig[] = [
    { type: 'goblin', count: goblinCount, spawnInterval: Math.max(0.3, 0.8 - (waveNum - 15) * 0.02), hpMultiplier: scale * 1.2, speedMultiplier: Math.min(1.5, 1.1 + (waveNum - 15) * 0.01) },
    { type: 'orc', count: orcCount, spawnInterval: 1.2, hpMultiplier: scale * 1.4 },
    { type: 'wraith', count: wraithCount, spawnInterval: 1.8, hpMultiplier: scale * 1.3 },
    { type: 'golem', count: golemCount, spawnInterval: 4.0, hpMultiplier: scale * 1.5 }
  ];

  if (bossCount > 0) {
    enemies.push({ type: 'boss' as const, count: bossCount, spawnInterval: 6.0, hpMultiplier: scale * 1.8 });
  }

  return {
    waveNumber: waveNum,
    title: `Onde tellurique Infinie #${waveNum}`,
    directorAction: {
      addRubbleCount: waveNum % 3 === 0 ? 1 : 0,
      message: `Survie infini : Multiplicateur de puissance ennemie x${scale.toFixed(2)}`
    },
    enemies,
    goldBonus: Math.floor(300 + (waveNum - 15) * 50)
  };
}
