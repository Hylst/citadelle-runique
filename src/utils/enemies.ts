import { EnemyType } from '../types';

/**
 * Visual & behavioral data for each enemy archetype.
 * Used to drive rich animations and theming across kingdoms.
 */
export interface EnemyVisualData {
  name: string;
  lore: string;
  baseColor: string;
  accentColor: string; // secondary color for inner details
  glowColor: string; // aura/shadow tint
  animationStyle: 'nervous' | 'heavy' | 'float' | 'stomp' | 'majestic';
  particleTrailColor: string;
  particleTrailRate: number; // particles/sec
  shape: 'triangle' | 'pentagon' | 'star' | 'octagon' | 'crown';
  tags: string[]; // combat traits
}

export const ENEMY_DICTIONARY: Record<EnemyType, EnemyVisualData> = {
  goblin: {
    name: 'Gobelin Véloce',
    lore: 'Une créature chétive mais incroyablement rapide. Se déplace en nuées pour submerger les défenses par le nombre.',
    baseColor: '#10b981',
    accentColor: '#fef08a',
    glowColor: '#10b98160',
    animationStyle: 'nervous',
    particleTrailColor: '#6ee7b7',
    particleTrailRate: 3,
    shape: 'triangle',
    tags: ['Rapide', 'Nuée']
  },
  orc: {
    name: 'Orque Fantassin',
    lore: 'Guerrier robuste à la peau de pierre. Ses pas résonnent comme des coups de tambour de guerre.',
    baseColor: '#f97316',
    accentColor: '#7c2d12',
    glowColor: '#f9731660',
    animationStyle: 'heavy',
    particleTrailColor: '#fb923c',
    particleTrailRate: 1.5,
    shape: 'pentagon',
    tags: ['Robuste', 'Lourd']
  },
  wraith: {
    name: 'Spectre Voleur d\'Âmes',
    lore: 'Entité éthérée protégée par un bouclier magique. Glisse entre les plans pour échapper aux attaques directes.',
    baseColor: '#c084fc',
    accentColor: '#f0abfc',
    glowColor: '#a855f780',
    animationStyle: 'float',
    particleTrailColor: '#d8b4fe',
    particleTrailRate: 4,
    shape: 'star',
    tags: ['Éthéré', 'Bouclier']
  },
  golem: {
    name: 'Golem de Granit',
    lore: 'Colosse de pierre animé par d\'anciennes runes. À sa destruction, son énergie se fragmente en deux Golemites vengeurs.',
    baseColor: '#92400e',
    accentColor: '#fbbf24',
    glowColor: '#b4530990',
    animationStyle: 'stomp',
    particleTrailColor: '#fcd34d',
    particleTrailRate: 2,
    shape: 'octagon',
    tags: ['Colosse', 'Scission']
  },
  boss: {
    name: 'Seigneur Tellurique',
    lore: 'Entité primordiale dont la simple présence fait trembler la terre. Sa couronne flamboie d\'une puissance ancienne.',
    baseColor: '#ef4444',
    accentColor: '#fbbf24',
    glowColor: '#dc262690',
    animationStyle: 'majestic',
    particleTrailColor: '#fecaca',
    particleTrailRate: 5,
    shape: 'crown',
    tags: ['Boss', 'Apocalyptique']
  }
};

/**
 * Tier metadata: visual & behavioral modifiers.
 * Tiers are computed based on wave multipliers to show difficulty progression.
 */
export interface TierData {
  label: string;
  color: string;
  glowColor: string;
  sizeMultiplier: number;
  auraIntensity: number; // 0-1
  ornament: 'none' | 'ring' | 'spikes' | 'crown';
}

export const TIER_DATA: Record<'normal' | 'elite' | 'champion', TierData> = {
  normal: {
    label: 'Normal',
    color: '#94a3b8',
    glowColor: '#94a3b840',
    sizeMultiplier: 1.0,
    auraIntensity: 0,
    ornament: 'none'
  },
  elite: {
    label: 'Élite',
    color: '#3b82f6',
    glowColor: '#3b82f660',
    sizeMultiplier: 1.12,
    auraIntensity: 0.5,
    ornament: 'ring'
  },
  champion: {
    label: 'Champion',
    color: '#f59e0b',
    glowColor: '#f59e0b80',
    sizeMultiplier: 1.28,
    auraIntensity: 1.0,
    ornament: 'spikes'
  }
};

/**
 * Determine enemy tier from wave multipliers.
 * Champion: hpMult >= 1.6 or spdMult >= 1.4
 * Elite: hpMult >= 1.3 or spdMult >= 1.2
 * Normal: otherwise
 */
export function computeEnemyTier(hpMult: number = 1, spdMult: number = 1): 'normal' | 'elite' | 'champion' {
  if (hpMult >= 1.6 || spdMult >= 1.4) return 'champion';
  if (hpMult >= 1.3 || spdMult >= 1.2) return 'elite';
  return 'normal';
}

/**
 * Kingdom-themed accent colors.
 * Each kingdom injects its personality into enemy visuals.
 */
export const KINGDOM_ACCENT_COLORS: Record<string, string> = {
  level_1: '#10b981', // emerald
  level_2: '#ef4444', // crimson
  level_3: '#06b6d4', // cyan
  level_4: '#a855f7', // violet
  level_5: '#84cc16', // toxic green
  level_6: '#f59e0b', // amber
  level_7: '#8b5cf6', // spectral violet
  level_8: '#dc2626'  // blood red
};

/**
 * Blend enemy base color with kingdom theme for variety.
 * Returns a slightly tinted version of the base color based on kingdom.
 */
export function blendEnemyColor(baseColor: string, kingdomAccent: string, strength: number = 0.25): string {
  // Simple weighted blend in hex
  const blend = (a: string, b: string, t: number) => {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ra = (pa >> 16) & 0xff, ga = (pa >> 8) & 0xff, ba_c = pa & 0xff;
    const rb = (pb >> 16) & 0xff, gb = (pb >> 8) & 0xff, bb = pb & 0xff;
    const r = Math.round(ra + (rb - ra) * t);
    const g = Math.round(ga + (gb - ga) * t);
    const b2 = Math.round(ba_c + (bb - ba_c) * t);
    return '#' + ((r << 16) | (g << 8) | b2).toString(16).padStart(6, '0');
  };
  return blend(baseColor, kingdomAccent, strength);
}

/**
 * Descriptive danger labels for tiers.
 */
export const TIER_DANGER_LABELS: Record<'normal' | 'elite' | 'champion', string> = {
  normal: 'Menace Standard',
  elite: 'Menace Élite : vigilance accrue',
  champion: 'Champion : puissance terrifiante'
};
