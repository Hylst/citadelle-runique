import { useState, useEffect, useRef, useCallback } from 'react';
import { HexCoord, Tower, Enemy, Projectile, Particle, WaveConfig, TargetPriority, TowerType, ActiveSpell, GameStats, PersistentProgress, GameSettings, DIFFICULTY_MULTIPLIERS } from './types';
import { getHexKey, findShortestPath, TOWER_DICTIONARY, getUpgradeCost } from './utils/hex';
import { KINGDOM_LEVELS, generateLevelGrid } from './utils/levels';
import { generateEndlessWave } from './utils/waves';
import { soundEngine } from './utils/sound';
import { Navbar } from './components/Navbar';
import { ActiveSpells } from './components/ActiveSpells';
import { TileMenu } from './components/TileMenu';
import { WaveTimeline } from './components/WaveTimeline';
import { LevelSelectModal } from './components/LevelSelectModal';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import { GameOverModal } from './components/GameOverModal';
import { SettingsModal } from './components/SettingsModal';
import { CanvasArena } from './components/CanvasArena';
import { OnboardingModal } from './components/OnboardingModal';

const LOCAL_STORAGE_KEY = 'citadelle_runique_progress_v1';

export default function App() {
  // --- PERSISTENT STATE ---
  const [persistentProgress, setPersistentProgress] = useState<PersistentProgress>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return {
      unlockedLevels: ['level_1'],
      completedLevels: {}
    };
  });

  const saveProgress = useCallback((nextProg: PersistentProgress) => {
    setPersistentProgress(nextProg);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextProg));
      } catch {}
    }
  }, []);

  // --- GAME SETTINGS (persistent, audio + visuals + difficulty) ---
  const [settings, setSettings] = useState<GameSettings>(() => soundEngine.loadSettings());

  const updateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    soundEngine.updateSettings(next);
  }, []);

  // difficulty multiplier for the currently selected difficulty
  const diffMul = DIFFICULTY_MULTIPLIERS[settings.difficulty];

  // --- ONBOARDING STATE ---
  // Show onboarding on first launch only (when never completed)
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => !persistentProgress.hasCompletedOnboarding);

  // --- CURRENT KINGDOM LEVEL STATE ---
  const [currentLevelId, setCurrentLevelId] = useState<string>('level_1');
  // Open level selection automatically after onboarding (or directly on launch if already done)
  const [isLevelSelectOpen, setIsLevelSelectOpen] = useState<boolean>(() => !!persistentProgress.hasCompletedOnboarding);

  const currentLevel = KINGDOM_LEVELS.find(lvl => lvl.id === currentLevelId) || KINGDOM_LEVELS[0];

  // Fundamental Game Resources
  const [castleHp, setCastleHp] = useState<number>(currentLevel.initCastleHp);
  const [gold, setGold] = useState<number>(currentLevel.initGold);
  const [mana, setMana] = useState<number>(100);

  // Map & Entities
  const [grid, setGrid] = useState<HexCoord[]>(() => generateLevelGrid(currentLevel.gridRadius));
  const [rubbleKeys, setRubbleKeys] = useState<Set<string>>(() => new Set<string>());
  const [towers, setTowers] = useState<Map<string, Tower>>(() => new Map<string, Tower>());
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);

  // Wave & Mode
  const [isWaveActive, setIsWaveActive] = useState<boolean>(false);
  const [autoWave, setAutoWave] = useState<boolean>(false);
  const [currentWaveIndex, setCurrentWaveIndex] = useState<number>(0);
  const [isEndlessMode, setIsEndlessMode] = useState<boolean>(false);
  const [endlessWaveNum, setEndlessWaveNum] = useState<number>(16);

  // Active Wave objects
  const currentWave: WaveConfig = isEndlessMode 
    ? generateEndlessWave(endlessWaveNum)
    : currentLevel.waves[currentWaveIndex] || currentLevel.waves[0];

  const nextWave: WaveConfig | null = isEndlessMode
    ? generateEndlessWave(endlessWaveNum + 1)
    : currentLevel.waves[currentWaveIndex + 1] || null;

  // Tactical Time controls
  const [gameSpeed, setGameSpeed] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Context radial Selection
  const [selectedCoord, setSelectedCoord] = useState<HexCoord | null>(null);

  // Spells
  const [selectedSpellId, setSelectedSpellId] = useState<'meteor' | 'blizzard' | 'repair' | null>(null);
  const [towerBoostTimer, setTowerBoostTimer] = useState<number>(0);

  const [spells, setSpells] = useState<Record<'meteor' | 'blizzard' | 'repair', ActiveSpell>>({
    meteor: {
      id: 'meteor', name: 'Frappe de Météore', description: 'Invoque un astre de feu qui pulvérise les démons et obstacles.', lore: 'Les Anciens Maîtres du Feu invoquaient cette pluie d\'étoiles pour ensevelir des armées entières.', manaCost: 50, cooldown: 30, currentCooldown: 0, isActive: false, icon: 'Flame', color: '#f97316'
    },
    blizzard: {
      id: 'blizzard', name: 'Blizzard Astral', description: 'Fige instantanément tous les monstres de l\'arène pendant 4.5s.', lore: 'Une fraction de seconde où l\'univers suspend son souffle, emprisonnant les âmes errantes dans une prison de glace.', manaCost: 60, cooldown: 40, currentCooldown: 0, isActive: false, icon: 'Snowflake', color: '#06b6d4'
    },
    repair: {
      id: 'repair', name: 'Renfort Divin', description: 'Restaure +15 PV au Château et double la cadence de tir pendant 8s.', lore: 'Le sacrifice des Anciens runes libère une énergie vitale pure capable de reformer la pierre et de doubler l\'ardeur des défenseurs.', manaCost: 40, cooldown: 45, currentCooldown: 0, isActive: false, icon: 'Sparkles', color: '#a855f7'
    }
  });

  // Modals
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);
  const [earnedStars, setEarnedStars] = useState<number>(0);

  // Performance Stats Ref
  const gameStatsRef = useRef<GameStats>({
    wavesCompleted: 0, enemiesDefeated: 0, goldEarned: currentLevel.initGold, goldSpent: 0, totalDamageDealt: 0, spellsCast: 0, towersBuilt: 0, enemiesSpawned: 0, tilesObstructed: 0
  });

  // Setup Level Map & initial pre-placed obstacles
  const initLevelMap = useCallback((lvlConfig: typeof currentLevel) => {
    const newGrid = generateLevelGrid(lvlConfig.gridRadius);
    setGrid(newGrid);
    setCastleHp(Math.round(lvlConfig.initCastleHp * DIFFICULTY_MULTIPLIERS[settings.difficulty].castleHp));
    setGold(lvlConfig.initGold);
    setMana(100);
    setTowers(new Map());
    setEnemies([]);
    setProjectiles([]);
    setParticles([]);
    setIsWaveActive(false);
    setIsGameOverOpen(false);
    setIsVictory(false);
    setIsEndlessMode(false);
    setCurrentWaveIndex(0);
    setSelectedCoord(null);
    setSelectedSpellId(null);

    // Pre-place starting rubbles
    const preRubble = new Set<string>();
    const startCoordKey = getHexKey(-lvlConfig.gridRadius, 0);
    const castleCoordKey = getHexKey(lvlConfig.gridRadius, 0);

    const available: HexCoord[] = newGrid.filter(g => {
      const k = getHexKey(g.q, g.r);
      const isEnv = (lvlConfig.environmentalTiles?.magma?.some(m => m.q === g.q && m.r === g.r)) ||
                    (lvlConfig.environmentalTiles?.ice?.some(ic => ic.q === g.q && ic.r === g.r)) ||
                    (lvlConfig.environmentalTiles?.manaCrystal?.some(mc => mc.q === g.q && mc.r === g.r));
      return k !== startCoordKey && k !== castleCoordKey && !isEnv;
    });

    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }

    for (let i = 0; i < Math.min(lvlConfig.prePlacedRubbleCount, available.length); i++) {
      preRubble.add(getHexKey(available[i].q, available[i].r));
    }
    setRubbleKeys(preRubble);
    
    gameStatsRef.current = {
      wavesCompleted: 0, enemiesDefeated: 0, goldEarned: lvlConfig.initGold, goldSpent: 0, totalDamageDealt: 0, spellsCast: 0, towersBuilt: 0, enemiesSpawned: 0, tilesObstructed: 0
    };

    // Background music alignment
    soundEngine.setBattleState('calm');
  }, [settings.difficulty]);

  // Launch on new level selection
  const handleSelectLevel = (levelId: string) => {
    const picked = KINGDOM_LEVELS.find(l => l.id === levelId) || KINGDOM_LEVELS[0];
    setCurrentLevelId(picked.id);
    initLevelMap(picked);
    setIsLevelSelectOpen(false);
    setIsPaused(false);
  };

  // Check Game Over Submersion
  useEffect(() => {
    if (castleHp <= 0 && !isGameOverOpen) {
      soundEngine.playDefeat();
      soundEngine.setBattleState('calm');
      setIsPaused(true);
      setIsVictory(false);
      setEarnedStars(0);
      setIsGameOverOpen(true);
    }
  }, [castleHp, isGameOverOpen]);

  // Timers and environmental active Mana Crystal generation
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isPaused) {
        // Active Mana Crystals generate mana!
        const manaCrystalCount = currentLevel.environmentalTiles?.manaCrystal?.length || 0;
        setMana(m => Math.min(100, m + 0.8 + manaCrystalCount * 0.4));

        setSpells(prev => ({
          meteor: { ...prev.meteor, currentCooldown: Math.max(0, prev.meteor.currentCooldown - 1) },
          blizzard: { ...prev.blizzard, currentCooldown: Math.max(0, prev.blizzard.currentCooldown - 1) },
          repair: { ...prev.repair, currentCooldown: Math.max(0, prev.repair.currentCooldown - 1) }
        }));

        setTowerBoostTimer(tb => Math.max(0, tb - 1));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, currentLevel]);

  // Algorithmic Director rubble insertion
  const applyDirectorRubble = useCallback((count: number) => {
    if (count <= 0) return;
    
    setRubbleKeys(prevRubble => {
      const nextRubble = new Set(prevRubble);
      const startCoord = { q: -currentLevel.gridRadius, r: 0 };
      const castleCoord = { q: currentLevel.gridRadius, r: 0 };

      const blockedSet = new Set(nextRubble);
      towers.forEach(t => blockedSet.add(getHexKey(t.q, t.r)));

      const gridSet = new Set(grid.map(g => getHexKey(g.q, g.r)));

      const availableEmpty: HexCoord[] = grid.filter(g => {
        const k = getHexKey(g.q, g.r);
        const isEnv = (currentLevel.environmentalTiles?.magma?.some(m => m.q === g.q && m.r === g.r)) ||
                      (currentLevel.environmentalTiles?.ice?.some(ic => ic.q === g.q && ic.r === g.r)) ||
                      (currentLevel.environmentalTiles?.manaCrystal?.some(mc => mc.q === g.q && mc.r === g.r));
        return !blockedSet.has(k) && k !== getHexKey(startCoord.q, startCoord.r) && k !== getHexKey(castleCoord.q, castleCoord.r) && !isEnv;
      });

      for (let i = availableEmpty.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [availableEmpty[i], availableEmpty[j]] = [availableEmpty[j], availableEmpty[i]];
      }

      let added = 0;
      for (const hex of availableEmpty) {
        if (added >= count) break;
        const testKey = getHexKey(hex.q, hex.r);
        blockedSet.add(testKey);

        if (findShortestPath(startCoord, castleCoord, blockedSet, gridSet)) {
          nextRubble.add(testKey);
          added++;
          setParticles(p => [...p, {
            x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.8, color: currentLevel.palette.accent, size: 10, shape: 'spark'
          }]);
        } else {
          blockedSet.delete(testKey);
        }
      }

      return nextRubble;
    });
  }, [grid, towers, currentLevel]);

  // Start wave
  const handleStartNextWave = useCallback(() => {
    if (isWaveActive) return;

    soundEngine.playWaveStart();
    soundEngine.setBattleState(currentWave.waveNumber === currentLevel.waves.length ? 'boss' : 'battle');
    applyDirectorRubble(currentWave.directorAction.addRubbleCount);
    setIsWaveActive(true);
    setSelectedCoord(null);
  }, [isWaveActive, currentWave, applyDirectorRubble, currentLevel]);

  // Auto wave
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (autoWave && !isWaveActive && !isGameOverOpen && castleHp > 0) {
      timeout = setTimeout(() => {
        handleStartNextWave();
      }, 2500);
    }
    return () => clearTimeout(timeout);
  }, [autoWave, isWaveActive, isGameOverOpen, castleHp, handleStartNextWave]);

  // Update Path
  const updateEnemyPaths = useCallback((updatedTowers: Map<string, Tower>) => {
    setEnemies(prev => prev.map(enemy => {
      const startCoord = { q: enemy.q, r: enemy.r };
      const castleCoord = { q: currentLevel.gridRadius, r: 0 };
      const blockedSet = new Set(rubbleKeys);
      updatedTowers.forEach(t => blockedSet.add(getHexKey(t.q, t.r)));
      const gridSet = new Set(grid.map(g => getHexKey(g.q, g.r)));

      const path = findShortestPath(startCoord, castleCoord, blockedSet, gridSet) || [startCoord, castleCoord];
      const nextHex = path.length > 1 ? path[1] : castleCoord;

      return {
        ...enemy,
        path,
        pathIndex: 1,
        targetQ: nextHex.q,
        targetR: nextHex.r
      };
    }));
  }, [grid, rubbleKeys, currentLevel]);

  // Would Block Verify
  const checkWouldBlockPath = useCallback((coord: HexCoord): boolean => {
    const startCoord = { q: -currentLevel.gridRadius, r: 0 };
    const castleCoord = { q: currentLevel.gridRadius, r: 0 };
    const testKey = getHexKey(coord.q, coord.r);

    if (testKey === getHexKey(startCoord.q, startCoord.r) || testKey === getHexKey(castleCoord.q, castleCoord.r)) {
      return true;
    }

    const blockedSet = new Set(rubbleKeys);
    towers.forEach(t => blockedSet.add(getHexKey(t.q, t.r)));
    blockedSet.add(testKey);

    const gridSet = new Set(grid.map(g => getHexKey(g.q, g.r)));
    const path = findShortestPath(startCoord, castleCoord, blockedSet, gridSet);

    return path === null;
  }, [grid, rubbleKeys, towers, currentLevel]);

  const handleBuildTower = (coord: HexCoord, type: TowerType) => {
    const stats = TOWER_DICTIONARY[type];
    if (gold < stats.baseCost || checkWouldBlockPath(coord)) return;

    soundEngine.playBuild();
    setGold(g => g - stats.baseCost);
    gameStatsRef.current.goldSpent += stats.baseCost;
    gameStatsRef.current.towersBuilt += 1;

    const towerId = `tower_${getHexKey(coord.q, coord.r)}`;
    setTowers(prevTowers => {
      const nextTowers = new Map(prevTowers);
      nextTowers.set(towerId, {
        id: towerId,
        q: coord.q,
        r: coord.r,
        type,
        level: 1,
        range: stats.range,
        damage: stats.damage,
        attackSpeed: stats.attackSpeed,
        targetPriority: 'first',
        lastShotTime: 0,
        totalKills: 0,
        totalDamageDealt: 0
      });
      updateEnemyPaths(nextTowers);
      return nextTowers;
    });

    setSelectedCoord(null);
  };

  const handleUpgradeTower = (towerId: string) => {
    const tower = towers.get(towerId);
    if (!tower) return;
    const stats = TOWER_DICTIONARY[tower.type];
    const cost = getUpgradeCost(tower.type, tower.level);
    if (gold < cost || tower.level >= 3) return;

    soundEngine.playUpgrade();
    setGold(g => g - cost);
    gameStatsRef.current.goldSpent += cost;

    setTowers(prevTowers => {
      const nextTowers = new Map(prevTowers);
      const nextLevel = tower.level + 1;
      const levelData = stats.levels[nextLevel - 1];
      const updated: Tower = {
        ...tower,
        level: nextLevel,
        damage: levelData.damage,
        range: levelData.range,
        attackSpeed: levelData.attackSpeed
      };

      // Evolution flourish particles around the tower
      const pos = { x: 0, y: 0 };
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        setParticles(p => [...p, {
          x: pos.x, y: pos.y, vx: Math.cos(ang) * 60, vy: Math.sin(ang) * 60, life: 0, maxLife: 0.6,
          color: stats.elementColor, size: 5, shape: i % 2 === 0 ? 'ring' : 'spark'
        }]);
      }

      nextTowers.set(towerId, updated);
      return nextTowers;
    });
  };

  const handleSellTower = (towerId: string) => {
    const tower = towers.get(towerId);
    if (!tower) return;

    soundEngine.playSell();
    const stats = TOWER_DICTIONARY[tower.type];
    const refund = Math.floor(stats.baseCost * (0.8 + (tower.level - 1) * 0.4));
    setGold(g => g + refund);

    setTowers(prevTowers => {
      const nextTowers = new Map(prevTowers);
      nextTowers.delete(towerId);
      updateEnemyPaths(nextTowers);
      return nextTowers;
    });

    setSelectedCoord(null);
  };

  const handleChangePriority = (towerId: string) => {
    soundEngine.playClick();
    setTowers(prevTowers => {
      const nextTowers = new Map(prevTowers);
      const tower = nextTowers.get(towerId);
      if (!tower) return nextTowers;

      const order: TargetPriority[] = ['first', 'strongest', 'fastest', 'last', 'weakest'];
      const nextIdx = (order.indexOf(tower.targetPriority) + 1) % order.length;
      nextTowers.set(towerId, { ...tower, targetPriority: order[nextIdx] });
      return nextTowers;
    });
  };

  // Wave Master Complete
  const handleWaveComplete = useCallback(() => {
    setIsWaveActive(false);
    soundEngine.setBattleState('calm');
    gameStatsRef.current.wavesCompleted += 1;
    const bonus = currentWave.goldBonus;
    setGold(g => g + bonus);
    soundEngine.playVictory();

    setParticles(p => [...p, {
      x: typeof window !== 'undefined' ? window.innerWidth / 2 : 600,
      y: 280,
      vx: 0,
      vy: -25,
      life: 0,
      maxLife: 1.6,
      color: '#f59e0b',
      size: 25,
      text: `+${bonus} 🪙 Boni tellurique !`,
      fontSize: 24
    }]);

    if (!isEndlessMode) {
      if (currentWaveIndex + 1 >= currentLevel.waves.length) {
        // KINGDOM LEVEL CONQUERED!
        soundEngine.playVictory();
        setIsVictory(true);
        setIsPaused(true);

        // Calculate Stars
        const hpRatio = castleHp / currentLevel.initCastleHp;
        const starsAchieved = hpRatio >= 0.8 ? 3 : hpRatio >= 0.4 ? 2 : 1;
        setEarnedStars(starsAchieved);

        // Update persistent level progress & unlock next
        const nextLvlIndex = KINGDOM_LEVELS.findIndex(l => l.id === currentLevelId) + 1;
        const nextLvl = KINGDOM_LEVELS[nextLvlIndex];
        
        saveProgress({
          ...persistentProgress,
          unlockedLevels: nextLvl && !persistentProgress.unlockedLevels.includes(nextLvl.id)
            ? [...persistentProgress.unlockedLevels, nextLvl.id]
            : persistentProgress.unlockedLevels,
          completedLevels: {
            ...persistentProgress.completedLevels,
            [currentLevelId]: {
              stars: Math.max(persistentProgress.completedLevels[currentLevelId]?.stars || 0, starsAchieved),
              highScore: gameStatsRef.current.goldEarned
            }
          }
        });

        setIsGameOverOpen(true);
      } else {
        setCurrentWaveIndex(idx => idx + 1);
      }
    } else {
      setEndlessWaveNum(num => num + 1);
    }
  }, [currentWave, currentWaveIndex, isEndlessMode, currentLevel, castleHp, currentLevelId, persistentProgress, saveProgress]);

  // Spells Cast
  const handleSelectSpell = (spellId: 'meteor' | 'blizzard' | 'repair') => {
    const spell = spells[spellId];
    if (mana < spell.manaCost || spell.currentCooldown > 0) return;

    if (spellId === 'meteor') {
      setSelectedSpellId('meteor');
      setSelectedCoord(null);
    } else if (spellId === 'blizzard') {
      soundEngine.playBlizzard();
      setMana(m => m - spell.manaCost);
      gameStatsRef.current.spellsCast += 1;
      setSpells(prev => ({ ...prev, blizzard: { ...prev.blizzard, currentCooldown: spell.cooldown } }));

      setEnemies(prev => prev.map(en => ({
        ...en,
        effects: {
          ...en.effects,
          slowPercent: 0.99,
          slowEndTime: performance.now() + 4800
        }
      })));

      for (let i = 0; i < 60; i++) {
        setParticles(p => [...p, {
          x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
          y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
          vx: (Math.random() - 0.5) * 25,
          vy: 60 + Math.random() * 60,
          life: 0,
          maxLife: 1.4,
          color: '#38bdf8',
          size: 4.5,
          shape: 'spark'
        }]);
      }
    } else if (spellId === 'repair') {
      soundEngine.playRepair();
      setMana(m => m - spell.manaCost);
      gameStatsRef.current.spellsCast += 1;
      setSpells(prev => ({ ...prev, repair: { ...prev.repair, currentCooldown: spell.cooldown } }));

      setCastleHp(hp => Math.min(currentLevel.initCastleHp, hp + 20));
      setTowerBoostTimer(8);

      for (let i = 0; i < 50; i++) {
        setParticles(p => [...p, {
          x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
          y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
          vx: 0,
          vy: -35 - Math.random() * 50,
          life: 0,
          maxLife: 1.1,
          color: i % 2 === 0 ? '#f59e0b' : '#d8b4fe',
          size: 5.5,
          shape: 'spark'
        }]);
      }
    }
  };

  const handleCastSpellTarget = (coord: HexCoord) => {
    if (selectedSpellId !== 'meteor') return;
    const spell = spells.meteor;
    if (mana < spell.manaCost) return;

    soundEngine.playMeteor();
    setMana(m => m - spell.manaCost);
    gameStatsRef.current.spellsCast += 1;
    setSpells(prev => ({ ...prev, meteor: { ...prev.meteor, currentCooldown: spell.cooldown } }));

    const targetKey = getHexKey(coord.q, coord.r);
    setSelectedSpellId(null);

    setProjectiles(proj => [...proj, {
      id: `meteor_${performance.now()}`,
      startX: typeof window !== 'undefined' ? window.innerWidth / 2 : 600,
      startY: -120,
      currentX: typeof window !== 'undefined' ? window.innerWidth / 2 : 600,
      currentY: -120,
      targetX: 0,
      targetY: 0,
      targetCoord: coord,
      speed: 800,
      damage: 500,
      aoeRadius: 190,
      type: 'meteor',
      color: '#f97316'
    }]);

    for (let i = 0; i < 25; i++) {
      setParticles(p => [...p, {
        x: (typeof window !== 'undefined' ? window.innerWidth / 2 : 600) + (Math.random() - 0.5) * 60,
        y: 220 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        life: 0,
        maxLife: 0.6,
        color: '#ea580c',
        size: 9,
        shape: 'ring'
      }]);
    }

    if (rubbleKeys.has(targetKey)) {
      setRubbleKeys(prev => {
        const next = new Set(prev);
        next.delete(targetKey);
        return next;
      });
      setParticles(p => [...p, {
        x: 600, y: 400, vx: 0, vy: -35, life: 0, maxLife: 1.1, color: '#f59e0b', size: 22, text: 'Gravats Désintégrés !', fontSize: 20
      }]);
    }
  };

  const handleResetGame = () => {
    soundEngine.playClick();
    initLevelMap(currentLevel);
    setIsPaused(false);
  };

  const handleNextLevel = () => {
    soundEngine.playClick();
    const nextLvlIndex = KINGDOM_LEVELS.findIndex(l => l.id === currentLevelId) + 1;
    const nextLvl = KINGDOM_LEVELS[nextLvlIndex];
    if (nextLvl) {
      handleSelectLevel(nextLvl.id);
    } else {
      setIsLevelSelectOpen(true);
      setIsGameOverOpen(false);
    }
  };

  const handleContinueEndless = () => {
    soundEngine.playClick();
    setIsGameOverOpen(false);
    setIsPaused(false);
    setIsVictory(false);
    setIsEndlessMode(true);
    setEndlessWaveNum(currentLevel.waves.length + 1);
  };

  const getSelectedTileType = (coord: HexCoord | null) => {
    if (!coord) return null;
    const key = getHexKey(coord.q, coord.r);
    if (coord.q === -currentLevel.gridRadius && coord.r === 0) return 'spawn';
    if (coord.q === currentLevel.gridRadius && coord.r === 0) return 'castle';
    if (rubbleKeys.has(key)) return 'rubble';
    if (currentLevel.environmentalTiles?.magma?.some(m => m.q === coord.q && m.r === coord.r)) return 'magma';
    if (currentLevel.environmentalTiles?.ice?.some(ic => ic.q === coord.q && ic.r === coord.r)) return 'ice';
    if (currentLevel.environmentalTiles?.manaCrystal?.some(mc => mc.q === coord.q && mc.r === coord.r)) return 'manaCrystal';
    if (towers.has(`tower_${key}`)) return 'tower';
    return 'empty';
  };

  const selectedTower = selectedCoord ? towers.get(`tower_${getHexKey(selectedCoord.q, selectedCoord.r)}`) || null : null;

  return (
    <main className="flex flex-col w-screen h-screen overflow-hidden overscroll-none font-['Outfit',sans-serif] select-none bg-slate-950">
      
      {/* Top Navbar */}
        <Navbar
          levelName={currentLevel.name}
          levelSubtitle={currentLevel.subtitle}
          castleHp={castleHp}
          maxCastleHp={Math.round(currentLevel.initCastleHp * diffMul.castleHp)}
          gold={gold}
          mana={mana}
          maxMana={100}
          currentWaveNumber={isEndlessMode ? endlessWaveNum : currentWave.waveNumber}
          maxWaveNumber={currentLevel.waves.length}
          gameSpeed={gameSpeed}
          isPaused={isPaused}
          onSpeedChange={spd => setGameSpeed(spd)}
          onTogglePause={() => setIsPaused(p => !p)}
          onStartNextWave={handleStartNextWave}
          isWaveActive={isWaveActive}
          onOpenEncyclopedia={() => setIsEncyclopediaOpen(true)}
          onOpenLevelSelect={() => setIsLevelSelectOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onResetGame={handleResetGame}
          autoWave={autoWave}
          onToggleAutoWave={() => setAutoWave(aw => !aw)}
          difficultyLabel={diffMul.label}
        />

      {/* Battle Canvas Arena */}
      <main className="relative flex-1 w-full h-full overflow-hidden bg-slate-950">
        
        <CanvasArena
          level={currentLevel}
          grid={grid}
          rubbleKeys={rubbleKeys}
          towers={towers}
          enemies={enemies}
          setEnemies={setEnemies}
          projectiles={projectiles}
          setProjectiles={setProjectiles}
          particles={particles}
          setParticles={setParticles}
          setCastleHp={setCastleHp}
          setGold={setGold}
          setMana={setMana}
          currentWave={currentWave}
          isWaveActive={isWaveActive}
          gameSpeed={gameSpeed}
          isPaused={isPaused}
          selectedCoord={selectedCoord}
          setSelectedCoord={setSelectedCoord}
          onOpenTileMenu={c => setSelectedCoord(c)}
          selectedSpellId={selectedSpellId}
          onCastSpellTarget={handleCastSpellTarget}
          statsRef={gameStatsRef}
          onWaveComplete={handleWaveComplete}
          isTowerBoostActive={towerBoostTimer > 0}
          settings={settings}
        />

        {/* Wave Overlay */}
        <WaveTimeline
          currentWave={currentWave}
          nextWave={nextWave}
          isWaveActive={isWaveActive}
          totalWaves={currentLevel.waves.length}
        />

        {/* Active Divin Spells Bar */}
        <ActiveSpells
          spells={spells}
          mana={mana}
          onSelectSpell={handleSelectSpell}
          selectedSpellId={selectedSpellId}
          onCancelSpell={() => setSelectedSpellId(null)}
          isTowerBoostActive={towerBoostTimer > 0}
        />

        {/* Context Menu Popover */}
        <TileMenu
          selectedCoord={selectedCoord}
          tileType={getSelectedTileType(selectedCoord)}
          tower={selectedTower}
          gold={gold}
          onClose={() => setSelectedCoord(null)}
          onBuildTower={handleBuildTower}
          onUpgradeTower={handleUpgradeTower}
          onSellTower={handleSellTower}
          onChangePriority={handleChangePriority}
          wouldBlockPath={selectedCoord ? checkWouldBlockPath(selectedCoord) : false}
        />

      </main>

      {/* Onboarding Modal (first launch) */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={() => {
          setIsOnboardingOpen(false);
          saveProgress({ ...persistentProgress, hasCompletedOnboarding: true });
          setIsLevelSelectOpen(true);
        }}
        onSkip={() => {
          setIsOnboardingOpen(false);
          saveProgress({ ...persistentProgress, hasCompletedOnboarding: true });
          setIsLevelSelectOpen(true);
        }}
      />

      {/* Level Selector Modal */}
      <LevelSelectModal
        isOpen={isLevelSelectOpen}
        levels={KINGDOM_LEVELS}
        progress={persistentProgress}
        onSelectLevel={handleSelectLevel}
        onClose={() => setIsLevelSelectOpen(false)}
      />

      {/* Codex Encyclopedia Modal */}
      <EncyclopediaModal
        isOpen={isEncyclopediaOpen}
        onClose={() => setIsEncyclopediaOpen(false)}
        onReplayTutorial={() => {
          setIsEncyclopediaOpen(false);
          setIsOnboardingOpen(true);
        }}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdateSettings={updateSettings}
        onClose={() => setIsSettingsOpen(false)}
        onResetProgress={() => {
          saveProgress({ unlockedLevels: ['level_1'], completedLevels: {} });
          soundEngine.playUpgrade();
        }}
      />

      {/* Celebration Game Over Modal */}
      <GameOverModal
        isOpen={isGameOverOpen}
        isVictory={isVictory}
        levelName={currentLevel.name}
        stats={gameStatsRef.current}
        earnedStars={earnedStars}
        onRestart={handleResetGame}
        onNextLevel={KINGDOM_LEVELS.findIndex(l => l.id === currentLevelId) + 1 < KINGDOM_LEVELS.length ? handleNextLevel : undefined}
        onOpenLevelSelect={() => {
          setIsGameOverOpen(false);
          setIsLevelSelectOpen(true);
        }}
        onContinueEndless={isVictory ? handleContinueEndless : undefined}
      />

    </main>
  );
}
