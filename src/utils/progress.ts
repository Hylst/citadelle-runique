import type { GameSettings, PersistentProgress } from "../types";
import { DEFAULT_SETTINGS, DIFFICULTY_MULTIPLIERS } from "../types";

export const PROGRESS_STORAGE_KEY = "citadelle_runique_progress_v1";
export const SETTINGS_STORAGE_KEY = "citadelle_runique_settings_v1";

export function defaultProgress(): PersistentProgress {
  return { unlockedLevels: ["level_1"], completedLevels: {} };
}

export function parseProgress(raw: string | null): PersistentProgress {
  const fallback = defaultProgress();
  if (!raw) return fallback;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return fallback;
    const source = data as Record<string, unknown>;
    const unlockedLevels = Array.isArray(source.unlockedLevels)
      ? [...new Set(["level_1", ...source.unlockedLevels.filter((id): id is string => typeof id === "string" && id.length > 0)])]
      : ["level_1"];
    const completedLevels: PersistentProgress["completedLevels"] = {};
    if (source.completedLevels && typeof source.completedLevels === "object" && !Array.isArray(source.completedLevels)) {
      for (const [id, value] of Object.entries(source.completedLevels as Record<string, unknown>)) {
        if (!value || typeof value !== "object" || Array.isArray(value)) continue;
        const entry = value as Record<string, unknown>;
        const stars = typeof entry.stars === "number" && Number.isFinite(entry.stars) ? Math.max(0, Math.min(3, Math.round(entry.stars))) : 0;
        const highScore = typeof entry.highScore === "number" && Number.isFinite(entry.highScore) ? Math.max(0, Math.round(entry.highScore)) : 0;
        if (id) completedLevels[id] = { stars, highScore };
      }
    }
    const progress: PersistentProgress = { unlockedLevels, completedLevels };
    if (source.hasCompletedOnboarding === true) progress.hasCompletedOnboarding = true;
    if (typeof source.totalGoldAccumulated === "number" && Number.isFinite(source.totalGoldAccumulated)) {
      progress.totalGoldAccumulated = Math.max(0, source.totalGoldAccumulated);
    }
    return progress;
  } catch {
    return fallback;
  }
}

export function serializeProgress(progress: PersistentProgress): string {
  return JSON.stringify(progress);
}

/**
 * Enregistre une victoire de royaume : etoiles conservees au maximum, meilleur
 * score conserve, et deblocage du royaume suivant s'il existe.
 */
export function recordLevelVictory(
  progress: PersistentProgress,
  levelId: string,
  stars: number,
  highScore: number,
  nextLevelId?: string,
): PersistentProgress {
  const clampedStars = Math.max(0, Math.min(3, Math.round(stars)));
  const previous = progress.completedLevels[levelId];
  const unlockedLevels = nextLevelId && !progress.unlockedLevels.includes(nextLevelId)
    ? [...progress.unlockedLevels, nextLevelId]
    : progress.unlockedLevels;
  return {
    ...progress,
    unlockedLevels,
    completedLevels: {
      ...progress.completedLevels,
      [levelId]: {
        stars: Math.max(previous?.stars ?? 0, clampedStars),
        highScore: Math.max(previous?.highScore ?? 0, Math.round(highScore)),
      },
    },
  };
}

export function parseSettings(raw: string | null): GameSettings {
  const fallback = { ...DEFAULT_SETTINGS };
  if (!raw) return fallback;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return fallback;
    const source = data as Record<string, unknown>;
    const volume = (value: unknown, def: number) =>
      typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : def;
    const difficulty = typeof source.difficulty === "string" && source.difficulty in DIFFICULTY_MULTIPLIERS
      ? (source.difficulty as GameSettings["difficulty"])
      : fallback.difficulty;
    return {
      masterVolume: volume(source.masterVolume, fallback.masterVolume),
      musicVolume: volume(source.musicVolume, fallback.musicVolume),
      sfxVolume: volume(source.sfxVolume, fallback.sfxVolume),
      particleQuality: source.particleQuality === "faible" || source.particleQuality === "élevée" ? source.particleQuality : fallback.particleQuality,
      screenShake: typeof source.screenShake === "boolean" ? source.screenShake : fallback.screenShake,
      damageNumbers: typeof source.damageNumbers === "boolean" ? source.damageNumbers : fallback.damageNumbers,
      showRangeOnHover: typeof source.showRangeOnHover === "boolean" ? source.showRangeOnHover : fallback.showRangeOnHover,
      difficulty,
    };
  } catch {
    return fallback;
  }
}
