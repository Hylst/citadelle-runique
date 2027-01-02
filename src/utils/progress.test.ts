import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../types";
import {
  defaultProgress,
  parseProgress,
  parseSettings,
  recordLevelVictory,
  serializeProgress,
} from "./progress";

describe("parseProgress", () => {
  it("retourne la progression par defaut sans sauvegarde", () => {
    expect(parseProgress(null)).toEqual(defaultProgress());
    expect(parseProgress("")).toEqual(defaultProgress());
  });

  it("tolere un JSON invalide ou une valeur inattendue", () => {
    expect(parseProgress("{oups")).toEqual(defaultProgress());
    expect(parseProgress("null")).toEqual(defaultProgress());
    expect(parseProgress("[]")).toEqual(defaultProgress());
    expect(parseProgress('"texte"')).toEqual(defaultProgress());
  });

  it("nettoie les niveaux debloques et force level_1", () => {
    const parsed = parseProgress(JSON.stringify({ unlockedLevels: ["level_2", 42, null, "", "level_2"], completedLevels: {} }));
    expect(parsed.unlockedLevels).toEqual(["level_1", "level_2"]);
  });

  it("nettoie les royaumes completes et borne les etoiles", () => {
    const parsed = parseProgress(JSON.stringify({
      unlockedLevels: ["level_1", "level_2"],
      completedLevels: {
        level_1: { stars: 7, highScore: 1234.6 },
        level_2: { stars: -2, highScore: "beaucoup" },
        level_3: "casse",
      },
      hasCompletedOnboarding: true,
      totalGoldAccumulated: 500,
    }));
    expect(parsed.completedLevels).toEqual({
      level_1: { stars: 3, highScore: 1235 },
      level_2: { stars: 0, highScore: 0 },
    });
    expect(parsed.hasCompletedOnboarding).toBe(true);
    expect(parsed.totalGoldAccumulated).toBe(500);
  });

  it("ne considere pas hasCompletedOnboarding si ce n'est pas true", () => {
    const parsed = parseProgress(JSON.stringify({ unlockedLevels: ["level_1"], completedLevels: {}, hasCompletedOnboarding: "oui" }));
    expect(parsed.hasCompletedOnboarding).toBeUndefined();
  });

  it("fait un aller-retour avec serializeProgress", () => {
    const progress = recordLevelVictory(defaultProgress(), "level_1", 3, 900, "level_2");
    expect(parseProgress(serializeProgress(progress))).toEqual(progress);
  });
});

describe("recordLevelVictory", () => {
  it("debloque le royaume suivant et enregistre etoiles et score", () => {
    const progress = recordLevelVictory(defaultProgress(), "level_1", 2, 400, "level_2");
    expect(progress.unlockedLevels).toEqual(["level_1", "level_2"]);
    expect(progress.completedLevels.level_1).toEqual({ stars: 2, highScore: 400 });
  });

  it("conserve le meilleur resultat lors d'une reprise", () => {
    const first = recordLevelVictory(defaultProgress(), "level_1", 3, 900, "level_2");
    const second = recordLevelVictory(first, "level_1", 1, 200, "level_2");
    expect(second.completedLevels.level_1).toEqual({ stars: 3, highScore: 900 });
    expect(second.unlockedLevels).toEqual(["level_1", "level_2"]);
  });

  it("ne duplique pas le royaume suivant deja debloque", () => {
    const first = recordLevelVictory(defaultProgress(), "level_1", 3, 900, "level_2");
    const second = recordLevelVictory(first, "level_1", 3, 900, "level_2");
    expect(second.unlockedLevels).toEqual(["level_1", "level_2"]);
  });
});

describe("parseSettings", () => {
  it("retourne les reglages par defaut sans sauvegarde ou avec du bruit", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("{pas du json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("[]")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{"difficulty":"triche"}')).toEqual(DEFAULT_SETTINGS);
  });

  it("borne les volumes et valide les choix", () => {
    const parsed = parseSettings(JSON.stringify({
      masterVolume: 160,
      musicVolume: -20,
      sfxVolume: "fort",
      particleQuality: "faible",
      screenShake: false,
      damageNumbers: "oui",
      difficulty: "légende",
    }));
    expect(parsed.masterVolume).toBe(100);
    expect(parsed.musicVolume).toBe(0);
    expect(parsed.sfxVolume).toBe(DEFAULT_SETTINGS.sfxVolume);
    expect(parsed.particleQuality).toBe("faible");
    expect(parsed.screenShake).toBe(false);
    expect(parsed.damageNumbers).toBe(DEFAULT_SETTINGS.damageNumbers);
    expect(parsed.difficulty).toBe("légende");
  });
});
