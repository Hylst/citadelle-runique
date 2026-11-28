export type HexCoord = {
  q: number;
  r: number;
};

export type HexTileType = 'empty' | 'spawn' | 'castle' | 'rubble' | 'tower' | 'magma' | 'ice' | 'manaCrystal';

export type TowerType = 'fire' | 'ice' | 'lightning' | 'earth' | 'support';

export type TargetPriority = 'first' | 'last' | 'strongest' | 'weakest' | 'fastest';

export type Difficulty = 'apprenti' | 'chevalier' | 'légende';

export interface GameSettings {
  masterVolume: number; // 0 - 100
  musicVolume: number; // 0 - 100
  sfxVolume: number; // 0 - 100
  particleQuality: 'faible' | 'élevée'; // particle density
  screenShake: boolean;
  damageNumbers: boolean;
  showRangeOnHover: boolean;
  difficulty: Difficulty;
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 80,
  musicVolume: 55,
  sfxVolume: 85,
  particleQuality: 'élevée',
  screenShake: true,
  damageNumbers: true,
  showRangeOnHover: true,
  difficulty: 'chevalier'
};

export const DIFFICULTY_MULTIPLIERS: Record<Difficulty, { enemyHp: number; enemySpeed: number; goldReward: number; castleHp: number; label: string; description: string }> = {
  apprenti: { enemyHp: 0.75, enemySpeed: 0.9, goldReward: 1.2, castleHp: 1.25, label: 'Apprenti', description: 'Ennemis plus faibles, or plus abondant. Idéal pour découvrir le jeu.' },
  chevalier: { enemyHp: 1.0, enemySpeed: 1.0, goldReward: 1.0, castleHp: 1.0, label: 'Chevalier', description: 'L\'expérience tactique équilibrée telle qu\'elle a été conçue.' },
  légende: { enemyHp: 1.35, enemySpeed: 1.12, goldReward: 0.9, castleHp: 0.85, label: 'Légende', description: 'Ennemis redoutables et rapides. Pour les maîtres tacticiens.' }
};

export interface TowerLevelData {
  name: string; // Evolution name for this tier
  damage: number;
  range: number;
  attackSpeed: number;
  cost: number; // cumulative upgrade cost to reach this level (level 1 = baseCost)
  ability?: string; // Special ability unlocked at this tier
}

export interface TowerStats {
  type: TowerType;
  name: string;
  description: string;
  lore: string;
  baseCost: number;
  upgradeCost: number;
  range: number; // in hex units
  damage: number;
  attackSpeed: number; // attacks per second
  elementColor: string;
  iconName: string;
  levels: TowerLevelData[]; // 3 evolution tiers
  tags: string[]; // Tactical tags (e.g., 'Zone', 'Contrôle', 'Anti-Blindage')
}

export interface Tower {
  id: string;
  q: number;
  r: number;
  type: TowerType;
  level: number;
  range: number;
  damage: number;
  attackSpeed: number;
  targetPriority: TargetPriority;
  lastShotTime: number;
  totalKills: number;
  totalDamageDealt: number;
  customStats?: {
    slowPercent?: number;
    slowDuration?: number;
    chainBounces?: number;
    armorShred?: number;
    speedBoost?: number;
    rangeBoost?: number;
  };
}

export type EnemyType = 'goblin' | 'orc' | 'wraith' | 'golem' | 'boss';

export interface Enemy {
  id: string;
  type: EnemyType;
  name: string;
  x: number; // pixel coords
  y: number;
  q: number; // current hex
  r: number;
  targetQ: number; // next hex in path
  targetR: number;
  path: HexCoord[];
  pathIndex: number;
  maxHp: number;
  hp: number;
  speed: number; // pixels per second
  baseSpeed: number;
  goldReward: number;
  damageToCastle: number;
  size: number;
  color: string; // primary color
  accentColor?: string; // kingdom-themed secondary color
  shape: 'triangle' | 'pentagon' | 'star' | 'octagon' | 'crown';
  tier: 'normal' | 'elite' | 'champion'; // visual & power tier
  hasShield?: boolean;
  shieldHitsRemaining?: number;
  isSplitting?: boolean; // For golem
  effects: {
    burnDamage?: number;
    burnEndTime?: number;
    slowPercent?: number;
    slowEndTime?: number;
    armorShredPercent?: number;
    armorShredEndTime?: number;
  };
  animationOffset: number;
  spawnTime: number; // timestamp for spawn animation
  rotation: number; // current rotation angle (radians)
}

export interface Projectile {
  id: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  targetEnemyId?: string;
  targetCoord?: HexCoord; // For meteor / earth lob
  speed: number;
  damage: number;
  aoeRadius?: number; // pixel radius
  type: TowerType | 'meteor';
  color: string;
  customEffects?: {
    slowPercent?: number;
    slowDuration?: number;
    chainRemaining?: number;
    hitEnemyIds?: Set<string>;
    armorShred?: number;
    ignite?: boolean;
  };
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  shape?: 'circle' | 'spark' | 'ring' | 'rune';
  text?: string; // For damage numbers
  fontSize?: number;
}

export interface WaveEnemyConfig {
  type: EnemyType;
  count: number;
  spawnInterval: number; // seconds between spawns
  hpMultiplier?: number;
  speedMultiplier?: number;
}

export interface WaveConfig {
  waveNumber: number;
  title: string;
  directorAction: {
    addRubbleCount: number;
    message: string;
  };
  enemies: WaveEnemyConfig[];
  goldBonus: number;
}

export interface ActiveSpell {
  id: 'meteor' | 'blizzard' | 'repair';
  name: string;
  description: string;
  lore: string;
  manaCost: number;
  cooldown: number; // seconds
  currentCooldown: number;
  isActive: boolean;
  icon: string;
  color: string;
}

export interface GameStats {
  wavesCompleted: number;
  enemiesDefeated: number;
  goldEarned: number;
  goldSpent: number;
  totalDamageDealt: number;
  spellsCast: number;
  towersBuilt: number;
  enemiesSpawned: number;
  tilesObstructed: number;
}

export type DifficultyTier = 'novice' | 'aventurier' | 'expert' | 'maître' | 'légende';

export const DIFFICULTY_TIER_META: Record<DifficultyTier, { label: string; color: string; icon: string }> = {
  novice: { label: 'Novice', color: '#10b981', icon: '🌱' },
  aventurier: { label: 'Aventurier', color: '#38bdf8', icon: '⚔️' },
  expert: { label: 'Expert', color: '#a855f7', icon: '🔥' },
  maître: { label: 'Maître', color: '#f97316', icon: '💀' },
  légende: { label: 'Légende', color: '#ef4444', icon: '👑' }
};

export interface LevelConfig {
  id: string;
  levelNumber: number;
  name: string;
  subtitle: string;
  description: string;
  lore: string;
  difficultyTier: DifficultyTier;
  emoji: string;
  palette: {
    bg: string;
    gridLine: string;
    tileBase: string;
    tileHover: string;
    accent: string;
  };
  gridRadius: number;
  initGold: number;
  initCastleHp: number;
  prePlacedRubbleCount: number;
  environmentalTiles?: {
    magma?: HexCoord[];
    ice?: HexCoord[];
    manaCrystal?: HexCoord[];
  };
  waves: WaveConfig[];
  unlockedByDefault?: boolean;
}

export interface PersistentProgress {
  unlockedLevels: string[]; // level ids
  completedLevels: Record<string, { stars: number; highScore: number }>;
  totalGoldAccumulated?: number;
  hasCompletedOnboarding?: boolean;
}

