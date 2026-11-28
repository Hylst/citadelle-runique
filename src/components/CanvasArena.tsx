import React, { useRef, useEffect, useState, useCallback } from 'react';
import { HexCoord, Enemy, Projectile, Particle, Tower, WaveConfig, LevelConfig, GameSettings, DIFFICULTY_MULTIPLIERS } from '../types';
import { HEX_SIZE, axialToPixel, pixelToAxial, getHexKey, findShortestPath, TOWER_DICTIONARY } from '../utils/hex';
import { soundEngine } from '../utils/sound';
import { ENEMY_DICTIONARY, TIER_DATA, computeEnemyTier, KINGDOM_ACCENT_COLORS, blendEnemyColor } from '../utils/enemies';

interface CanvasArenaProps {
  level: LevelConfig;
  grid: HexCoord[];
  rubbleKeys: Set<string>;
  towers: Map<string, Tower>;
  enemies: Enemy[];
  setEnemies: React.Dispatch<React.SetStateAction<Enemy[]>>;
  projectiles: Projectile[];
  setProjectiles: React.Dispatch<React.SetStateAction<Projectile[]>>;
  particles: Particle[];
  setParticles: React.Dispatch<React.SetStateAction<Particle[]>>;
  setCastleHp: React.Dispatch<React.SetStateAction<number>>;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  setMana: React.Dispatch<React.SetStateAction<number>>;
  currentWave: WaveConfig | null;
  isWaveActive: boolean;
  gameSpeed: number;
  isPaused: boolean;
  selectedCoord: HexCoord | null;
  setSelectedCoord: React.Dispatch<React.SetStateAction<HexCoord | null>>;
  onOpenTileMenu: (coord: HexCoord) => void;
  selectedSpellId: 'meteor' | 'blizzard' | 'repair' | null;
  onCastSpellTarget: (coord: HexCoord) => void;
  statsRef: React.MutableRefObject<{
    wavesCompleted: number;
    enemiesDefeated: number;
    goldEarned: number;
    goldSpent: number;
    totalDamageDealt: number;
    spellsCast: number;
    towersBuilt: number;
  }>;
  onWaveComplete: () => void;
  isTowerBoostActive?: boolean;
  settings: GameSettings;
}

export const CanvasArena: React.FC<CanvasArenaProps> = ({
  level,
  grid,
  rubbleKeys,
  towers,
  enemies,
  setEnemies,
  projectiles,
  setProjectiles,
  particles,
  setParticles,
  setCastleHp,
  setGold,
  setMana,
  currentWave,
  isWaveActive,
  gameSpeed,
  isPaused,
  selectedCoord,
  setSelectedCoord,
  onOpenTileMenu,
  selectedSpellId,
  onCastSpellTarget,
  statsRef,
  onWaveComplete,
  isTowerBoostActive,
  settings
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Viewport / Camera state
  const [camera, setCamera] = useState({ panX: 0, panY: 0, scale: 1 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const touchDistRef = useRef<number | null>(null);
  const hoveredCoordRef = useRef<HexCoord | null>(null);

  // Ambient UI Fireflies/Stardust state
  const ambientFireflies = useRef<Array<{ x: number; y: number; vx: number; vy: number; size: number; color: string; speed: number }>>([]);
  useEffect(() => {
    const flies: Array<{ x: number; y: number; vx: number; vy: number; size: number; color: string; speed: number }> = [];
    for (let i = 0; i < 35; i++) {
      flies.push({
        x: Math.random() * 2000 - 400,
        y: Math.random() * 2000 - 400,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        size: Math.random() * 2.5 + 1,
        color: i % 3 === 0 ? level.palette.accent : i % 3 === 1 ? '#38bdf8' : '#f59e0b',
        speed: Math.random() * 0.5 + 0.5
      });
    }
    ambientFireflies.current = flies;
  }, [level]);

  // Reference state for game update engine
  const gameState = useRef({
    level,
    grid,
    rubbleKeys,
    towers,
    enemies,
    projectiles,
    particles,
    gameSpeed,
    isPaused,
    isWaveActive,
    currentWave,
    isTowerBoostActive
  });

  // Settings ref (avoids re-running the heavy game loop on every settings change)
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Screen shake state (internal)
  const shakeRef = useRef({ intensity: 0, x: 0, y: 0 });
  const triggerShake = useCallback((intensity: number) => {
    if (!settingsRef.current.screenShake) return;
    shakeRef.current.intensity = Math.min(28, shakeRef.current.intensity + intensity);
  }, []);

  useEffect(() => {
    gameState.current = {
      level,
      grid,
      rubbleKeys,
      towers,
      enemies,
      projectiles,
      particles,
      gameSpeed,
      isPaused,
      isWaveActive,
      currentWave,
      isTowerBoostActive
    };
  }, [level, grid, rubbleKeys, towers, enemies, projectiles, particles, gameSpeed, isPaused, isWaveActive, currentWave, isTowerBoostActive]);

  // Center Map
  const centerGrid = useCallback(() => {
    if (!canvasRef.current) return;
    const width = canvasRef.current.clientWidth;
    const height = canvasRef.current.clientHeight;
    
    const mapWidth = (level.gridRadius * 2 + 3) * HEX_SIZE * Math.sqrt(3);
    const mapHeight = (level.gridRadius * 2 + 3) * HEX_SIZE * 1.5;

    const scaleX = width / mapWidth;
    const scaleY = height / mapHeight;
    const baseScale = Math.min(1.2, Math.max(0.4, Math.min(scaleX, scaleY) * 0.95));

    setCamera({
      panX: width / 2,
      panY: height / 2 + 10,
      scale: baseScale
    });
  }, [level.gridRadius]);

  useEffect(() => {
    centerGrid();
    window.addEventListener('resize', centerGrid);
    return () => window.removeEventListener('resize', centerGrid);
  }, [centerGrid]);

  // Wave Spawner reference setup
  const waveState = useRef({
    spawnedCounts: new Map<string, number>(),
    nextSpawnTimes: new Map<string, number>(),
    isWaveInitialized: false
  });

  useEffect(() => {
    if (isWaveActive && currentWave && !waveState.current.isWaveInitialized) {
      waveState.current.spawnedCounts.clear();
      waveState.current.nextSpawnTimes.clear();
      currentWave.enemies.forEach((cfg, idx) => {
        waveState.current.spawnedCounts.set(`${cfg.type}_${idx}`, 0);
        waveState.current.nextSpawnTimes.set(`${cfg.type}_${idx}`, performance.now() + idx * 400);
      });
      waveState.current.isWaveInitialized = true;
    }
    if (!isWaveActive) {
      waveState.current.isWaveInitialized = false;
    }
  }, [isWaveActive, currentWave]);

  // Screen to world transform
  const screenToWorld = useCallback((screenX: number, screenY: number) => {
    return {
      x: (screenX - camera.panX) / camera.scale,
      y: (screenY - camera.panY) / camera.scale
    };
  }, [camera]);

  // Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: camera.panX,
      panY: camera.panY
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();

    if (isDraggingRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setCamera((prev) => ({
        ...prev,
        panX: dragStartRef.current.panX + dx,
        panY: dragStartRef.current.panY + dy
      }));
    } else {
      const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hex = pixelToAxial(world.x, world.y, HEX_SIZE);
      const isInsideGrid = grid.some(g => g.q === hex.q && g.r === hex.r);
      hoveredCoordRef.current = isInsideGrid ? hex : null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);

    if (dx < 6 && dy < 6 && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hex = pixelToAxial(world.x, world.y, HEX_SIZE);

      const isInsideGrid = grid.some(g => g.q === hex.q && g.r === hex.r);
      if (isInsideGrid) {
        if (selectedSpellId) {
          onCastSpellTarget(hex);
        } else {
          setSelectedCoord(hex);
          onOpenTileMenu(hex);
        }
      } else {
        setSelectedCoord(null);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    const newScale = Math.min(2.5, Math.max(0.3, camera.scale * zoomFactor));

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const panX = mouseX - (mouseX - camera.panX) * (newScale / camera.scale);
    const panY = mouseY - (mouseY - camera.panY) * (newScale / camera.scale);

    setCamera({ panX, panY, scale: newScale });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      isDraggingRef.current = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2 && touchDistRef.current !== null && canvasRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const factor = dist / touchDistRef.current;
      touchDistRef.current = dist;

      const newScale = Math.min(2.5, Math.max(0.3, camera.scale * factor));
      setCamera(prev => ({ ...prev, scale: newScale }));
    }
  };

  // Master update engine Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const {
        level,
        grid,
        rubbleKeys,
        towers,
        enemies,
        projectiles,
        particles,
        gameSpeed,
        isPaused,
        isWaveActive,
        currentWave,
        isTowerBoostActive
      } = gameState.current;

      const effectiveSpeed = isPaused ? 0 : gameSpeed;
      const delta = dt * effectiveSpeed;

      // 1. GAMEPLAY UPDATES
      if (effectiveSpeed > 0) {
        
        // --- A. SPAWN ENEMIES ---
        if (isWaveActive && currentWave && waveState.current.isWaveInitialized) {
          let hasRemainingEnemies = false;

          currentWave.enemies.forEach((cfg, idx) => {
            const key = `${cfg.type}_${idx}`;
            const spawned = waveState.current.spawnedCounts.get(key) || 0;
            const nextTime = waveState.current.nextSpawnTimes.get(key) || now;

            if (spawned < cfg.count) {
              hasRemainingEnemies = true;
              if (now >= nextTime) {
                waveState.current.spawnedCounts.set(key, spawned + 1);
                waveState.current.nextSpawnTimes.set(key, now + cfg.spawnInterval * 1000 / gameSpeed);

                const startCoord = { q: -level.gridRadius, r: 0 };
                const castleCoord = { q: level.gridRadius, r: 0 };

                const blockedSet = new Set(rubbleKeys);
                towers.forEach(t => blockedSet.add(getHexKey(t.q, t.r)));
                const gridSet = new Set(grid.map(g => getHexKey(g.q, g.r)));

                const path = findShortestPath(startCoord, castleCoord, blockedSet, gridSet) || [startCoord, castleCoord];
                const startPos = axialToPixel(startCoord.q, startCoord.r, HEX_SIZE);

                const nextHex = path.length > 1 ? path[1] : castleCoord;

                const diff = DIFFICULTY_MULTIPLIERS[settingsRef.current.difficulty];
                const rawHpMult = cfg.hpMultiplier || 1;
                const rawSpdMult = cfg.speedMultiplier || 1;
                const hpMult = rawHpMult * diff.enemyHp;
                const spdMult = rawSpdMult * diff.enemySpeed;
                const goldBase = diff.goldReward;

                // Visual data from dictionary
                const visualData = ENEMY_DICTIONARY[cfg.type];

                // Compute tier based on wave multipliers (before difficulty)
                const tier = computeEnemyTier(rawHpMult, rawSpdMult);
                const tierData = TIER_DATA[tier];

                // Kingdom-themed color blend
                const kingdomAccent = KINGDOM_ACCENT_COLORS[level.id] || level.palette.accent;
                const themedColor = blendEnemyColor(visualData.baseColor, kingdomAccent, 0.3);

                // Base stats (keep consistent with original values)
                let baseMaxHp = 40;
                let baseSpeed = 55;
                let baseSize = 16;
                let baseGold = 12;
                let hasShield = false;
                let shieldHits = 0;
                let isSplitting = false;
                let damageToCastle = 1;

                if (cfg.type === 'goblin') {
                  baseMaxHp = 32; baseSpeed = 75; baseSize = 14; baseGold = 8;
                } else if (cfg.type === 'orc') {
                  baseMaxHp = 85; baseSpeed = 48; baseSize = 18; baseGold = 15;
                } else if (cfg.type === 'wraith') {
                  baseMaxHp = 55; baseSpeed = 62; baseSize = 17; baseGold = 20;
                  hasShield = true; shieldHits = 2;
                } else if (cfg.type === 'golem') {
                  baseMaxHp = 350; baseSpeed = 30; baseSize = 24; baseGold = 45;
                  isSplitting = true; damageToCastle = 3;
                } else if (cfg.type === 'boss') {
                  baseMaxHp = 1200; baseSpeed = 38; baseSize = 28; baseGold = 150;
                  damageToCastle = 5;
                }

                // Apply tier & difficulty multipliers
                const maxHp = Math.round(baseMaxHp * hpMult);
                const finalSpeed = baseSpeed * spdMult;
                const goldReward = Math.round(baseGold * goldBase);
                const size = baseSize * tierData.sizeMultiplier;

                const newEnemy: Enemy = {
                  id: `enemy_${performance.now()}_${Math.random()}`,
                  type: cfg.type,
                  name: cfg.type,
                  x: startPos.x,
                  y: startPos.y,
                  q: startCoord.q,
                  r: startCoord.r,
                  targetQ: nextHex.q,
                  targetR: nextHex.r,
                  path,
                  pathIndex: 1,
                  maxHp,
                  hp: maxHp,
                  speed: finalSpeed,
                  baseSpeed: finalSpeed,
                  goldReward,
                  damageToCastle,
                  size,
                  color: themedColor,
                  accentColor: visualData.accentColor,
                  shape: visualData.shape,
                  tier,
                  hasShield,
                  shieldHitsRemaining: shieldHits,
                  isSplitting,
                  effects: {},
                  animationOffset: Math.random() * 100,
                  spawnTime: now,
                  rotation: Math.random() * Math.PI * 2
                };

                // Spawn particle burst for non-normal tiers
                if (tier === 'elite' || tier === 'champion') {
                  for (let i = 0; i < (tier === 'champion' ? 16 : 10); i++) {
                    const ang = (i / (tier === 'champion' ? 16 : 10)) * Math.PI * 2;
                    setParticles(p => [...p, {
                      x: startPos.x, y: startPos.y,
                      vx: Math.cos(ang) * 60, vy: Math.sin(ang) * 60,
                      life: 0, maxLife: 0.6,
                      color: tierData.color, size: 4, shape: 'spark'
                    }]);
                  }
                }

                setEnemies(prev => [...prev, newEnemy]);
              }
            }
          });

          if (!hasRemainingEnemies && enemies.length === 0 && isWaveActive) {
            onWaveComplete();
          }
        }

        // --- B. MOVE & UPDATE ENEMIES ---
        setEnemies(prevEnemies => {
          const updatedEnemies: Enemy[] = [];
          const newGolemites: Enemy[] = [];

          prevEnemies.forEach(enemy => {
            let nextHp = enemy.hp;

            // Apply Burn DoT
            if (enemy.effects.burnDamage && enemy.effects.burnEndTime && now < enemy.effects.burnEndTime) {
              const burnTick = enemy.effects.burnDamage * delta;
              nextHp -= burnTick;
              statsRef.current.totalDamageDealt += burnTick;
              
              if (Math.random() < 0.25) {
                setParticles(p => [...p, {
                  x: enemy.x + (Math.random() - 0.5) * enemy.size,
                  y: enemy.y + (Math.random() - 0.5) * enemy.size,
                  vx: (Math.random() - 0.5) * 15,
                  vy: -20 - Math.random() * 20,
                  life: 0,
                  maxLife: 0.45,
                  color: '#f97316',
                  size: 4,
                  shape: 'spark'
                }]);
              }
            }

            if (nextHp <= 0) {
              // Enemy Defeated
              soundEngine.playEnemyDie();
              statsRef.current.enemiesDefeated += 1;
              const earned = enemy.goldReward;
              statsRef.current.goldEarned += earned;
              setGold(g => g + earned);
              setMana(m => Math.min(100, m + 1));

              for (let i = 0; i < 12; i++) {
                setParticles(p => [...p, {
                  x: enemy.x,
                  y: enemy.y,
                  vx: (Math.random() - 0.5) * 80,
                  vy: (Math.random() - 0.5) * 80,
                  life: 0,
                  maxLife: 0.7,
                  color: i % 2 === 0 ? '#f59e0b' : enemy.color,
                  size: i % 2 === 0 ? 6 : 4,
                  shape: i % 3 === 0 ? 'ring' : 'spark'
                }]);
              }

              setParticles(p => [...p, {
                x: enemy.x,
                y: enemy.y - 15,
                vx: 0,
                vy: -35,
                life: 0,
                maxLife: 1.0,
                color: '#f59e0b',
                size: 14,
                text: `+${earned} 🪙`,
                fontSize: 14
              }]);

              // Golem split
              if (enemy.isSplitting) {
                for (let k = 0; k < 2; k++) {
                  newGolemites.push({
                    ...enemy,
                    id: `golemite_${performance.now()}_${k}`,
                    type: 'orc' as const,
                    name: 'Golemite',
                    x: enemy.x + (k === 0 ? -12 : 12),
                    y: enemy.y + (k === 0 ? 12 : -12),
                    maxHp: Math.round(enemy.maxHp * 0.35),
                    hp: Math.round(enemy.maxHp * 0.35),
                    speed: enemy.baseSpeed * 1.4,
                    baseSpeed: enemy.baseSpeed * 1.4,
                    size: enemy.size * 0.65,
                    goldReward: Math.round(enemy.goldReward * 0.4),
                    shape: 'pentagon' as const,
                    tier: 'normal' as const,
                    hasShield: false,
                    shieldHitsRemaining: 0,
                    isSplitting: false,
                    effects: {},
                    spawnTime: now,
                    rotation: Math.random() * Math.PI * 2
                  });
                }

                // Split particle explosion
                for (let p = 0; p < 20; p++) {
                  const ang = (p / 20) * Math.PI * 2;
                  setParticles(prev => [...prev, {
                    x: enemy.x, y: enemy.y,
                    vx: Math.cos(ang) * 80, vy: Math.sin(ang) * 80,
                    life: 0, maxLife: 0.7,
                    color: enemy.color, size: 5, shape: 'spark'
                  }]);
                }
              }

              return;
            }

            // Move
            let currSpeed = enemy.baseSpeed;
            if (enemy.effects.slowPercent && enemy.effects.slowEndTime && now < enemy.effects.slowEndTime) {
              currSpeed *= (1 - enemy.effects.slowPercent);
              if (Math.random() < 0.15) {
                setParticles(p => [...p, {
                  x: enemy.x + (Math.random() - 0.5) * enemy.size,
                  y: enemy.y + (Math.random() - 0.5) * enemy.size,
                  vx: (Math.random() - 0.5) * 5,
                  vy: 8,
                  life: 0,
                  maxLife: 0.35,
                  color: '#06b6d4',
                  size: 2.5,
                  shape: 'spark'
                }]);
              }
            }

            // Check Environmental hazard tiles under enemy
            const envMagma = level.environmentalTiles?.magma || [];
            const envIce = level.environmentalTiles?.ice || [];
            if (envMagma.some(m => m.q === enemy.q && m.r === enemy.r)) {
              nextHp -= 5 * delta; // takes environmental damage
            }
            if (envIce.some(ic => ic.q === enemy.q && ic.r === enemy.r)) {
              currSpeed *= 0.65; // slowed by ice
            }

            const targetPixel = axialToPixel(enemy.targetQ, enemy.targetR, HEX_SIZE);
            const dx = targetPixel.x - enemy.x;
            const dy = targetPixel.y - enemy.y;
            const distToTarget = Math.hypot(dx, dy);

            const moveStep = currSpeed * delta;

            let nextX = enemy.x;
            let nextY = enemy.y;
            let nextQ = enemy.q;
            let nextR = enemy.r;
            let nextTargetQ = enemy.targetQ;
            let nextTargetR = enemy.targetR;
            let nextPathIndex = enemy.pathIndex;

            if (distToTarget <= moveStep) {
              nextX = targetPixel.x;
              nextY = targetPixel.y;
              nextQ = nextTargetQ;
              nextR = nextTargetR;

              if (nextQ === level.gridRadius && nextR === 0) {
                soundEngine.playCastleHit();
                triggerShake(enemy.type === 'boss' ? 16 : enemy.type === 'golem' ? 10 : 5);
                setCastleHp(chp => Math.max(0, chp - enemy.damageToCastle));
                setParticles(p => [...p, {
                  x: nextX,
                  y: nextY - 20,
                  vx: 0,
                  vy: -45,
                  life: 0,
                  maxLife: 1.1,
                  color: '#ef4444',
                  size: 20,
                  text: `-${enemy.damageToCastle} 💥`,
                  fontSize: 18
                }]);
                return;
              }

              if (nextPathIndex + 1 < enemy.path.length) {
                nextPathIndex += 1;
                const nextHex = enemy.path[nextPathIndex];
                nextTargetQ = nextHex.q;
                nextTargetR = nextHex.r;
              }
            } else {
              const angle = Math.atan2(dy, dx);
              nextX += Math.cos(angle) * moveStep;
              nextY += Math.sin(angle) * moveStep;
              const currentHex = pixelToAxial(nextX, nextY, HEX_SIZE);
              nextQ = currentHex.q;
              nextR = currentHex.r;
            }

            updatedEnemies.push({
              ...enemy,
              x: nextX,
              y: nextY,
              q: nextQ,
              r: nextR,
              targetQ: nextTargetQ,
              targetR: nextTargetR,
              pathIndex: nextPathIndex,
              hp: nextHp
            });
          });

          return [...updatedEnemies, ...newGolemites];
        });

        // --- C. TOWERS ATTACKING ---
        towers.forEach(tower => {
          if (tower.type === 'support') return;

          const stats = TOWER_DICTIONARY[tower.type];
          let atkSpeed = tower.attackSpeed;
          if (isTowerBoostActive) atkSpeed *= 2;
          
          let hasSupportNeighbor = false;
          towers.forEach(other => {
            if (other.type === 'support' && findShortestPath({ q: tower.q, r: tower.r }, { q: other.q, r: other.r }, new Set(), new Set(grid.map(g => getHexKey(g.q, g.r))))?.length === 2) {
              hasSupportNeighbor = true;
            }
          });
          if (hasSupportNeighbor) atkSpeed *= 1.25;

          const cooldown = 1000 / atkSpeed;

          if (now - tower.lastShotTime >= cooldown) {
            const towerPos = axialToPixel(tower.q, tower.r, HEX_SIZE);
            let effectiveRange = tower.range;
            if (hasSupportNeighbor) effectiveRange *= 1.15;

            const enemiesInRange = enemies.filter(enemy => {
              const dist = Math.hypot(enemy.x - towerPos.x, enemy.y - towerPos.y);
              return dist <= effectiveRange * HEX_SIZE;
            });

            if (enemiesInRange.length > 0) {
              enemiesInRange.sort((a, b) => {
                if (tower.targetPriority === 'first') {
                  return (b.pathIndex - a.pathIndex) || (Math.hypot(a.x - towerPos.x, a.y - towerPos.y) - Math.hypot(b.x - towerPos.x, b.y - towerPos.y));
                } else if (tower.targetPriority === 'last') {
                  return (a.pathIndex - b.pathIndex);
                } else if (tower.targetPriority === 'strongest') {
                  return b.hp - a.hp;
                } else if (tower.targetPriority === 'weakest') {
                  return a.hp - b.hp;
                } else if (tower.targetPriority === 'fastest') {
                  return b.baseSpeed - a.baseSpeed;
                }
                return 0;
              });

              const target = enemiesInRange[0];
              tower.lastShotTime = now;

              if (tower.type === 'fire') {
                soundEngine.playShootFire();
                setProjectiles(proj => [...proj, {
                  id: `proj_${performance.now()}_${Math.random()}`,
                  startX: towerPos.x,
                  startY: towerPos.y,
                  currentX: towerPos.x,
                  currentY: towerPos.y,
                  targetX: target.x,
                  targetY: target.y,
                  targetEnemyId: target.id,
                  speed: 420,
                  damage: tower.damage,
                  aoeRadius: 80 + (tower.level - 1) * 15,
                  type: 'fire',
                  color: stats.elementColor,
                  customEffects: { ignite: true }
                }]);
              } else if (tower.type === 'earth') {
                soundEngine.playShootEarth();
                setProjectiles(proj => [...proj, {
                  id: `proj_${performance.now()}_${Math.random()}`,
                  startX: towerPos.x,
                  startY: towerPos.y,
                  currentX: towerPos.x,
                  currentY: towerPos.y,
                  targetX: target.x,
                  targetY: target.y,
                  targetEnemyId: target.id,
                  speed: 340,
                  damage: tower.damage,
                  aoeRadius: 45,
                  type: 'earth',
                  color: stats.elementColor,
                  customEffects: { armorShred: 0.25 }
                }]);
              } else if (tower.type === 'ice') {
                soundEngine.playShootIce();
                // Visual frost ray
                for (let k = 0; k < 8; k++) {
                  const factor = k / 8;
                  setParticles(p => [...p, {
                    x: towerPos.x + (target.x - towerPos.x) * factor,
                    y: towerPos.y + (target.y - towerPos.y) * factor,
                    vx: (Math.random() - 0.5) * 10,
                    vy: (Math.random() - 0.5) * 10,
                    life: 0,
                    maxLife: 0.25,
                    color: stats.elementColor,
                    size: 3,
                    shape: 'spark'
                  }]);
                }

                setEnemies(prev => prev.map(en => {
                  if (en.id === target.id) {
                    let finalDmg = tower.damage;
                    if (en.effects.armorShredPercent) finalDmg *= (1 + en.effects.armorShredPercent);
                    tower.totalDamageDealt += finalDmg;
                    statsRef.current.totalDamageDealt += finalDmg;
                    if (finalDmg >= en.hp) tower.totalKills += 1;

                    return {
                      ...en,
                      hp: en.hp - finalDmg,
                      effects: {
                        ...en.effects,
                        slowPercent: 0.5 + (tower.level - 1) * 0.08,
                        slowEndTime: now + 2800
                      }
                    };
                  }
                  return en;
                }));

                setParticles(p => [...p, {
                  x: target.x, y: target.y - 20, vx: 0, vy: -25, life: 0, maxLife: 0.8, color: '#38bdf8', size: 14, text: 'Givré !', fontSize: 13
                }]);
              } else if (tower.type === 'lightning') {
                soundEngine.playShootLightning();
                
                const hitSet = new Set<string>();
                hitSet.add(target.id);

                const chainTargets = enemies.filter(en => en.id !== target.id && Math.hypot(en.x - target.x, en.y - target.y) <= 160).slice(0, 2 + (tower.level - 1));
                chainTargets.forEach(ct => hitSet.add(ct.id));

                hitSet.forEach(hitId => {
                  const hitEn = enemies.find(e => e.id === hitId);
                  if (hitEn) {
                    // electrical flash
                    for (let s = 0; s < 7; s++) {
                      setParticles(p => [...p, {
                        x: hitEn.x + (Math.random() - 0.5) * 25,
                        y: hitEn.y + (Math.random() - 0.5) * 25,
                        vx: (Math.random() - 0.5) * 50,
                        vy: (Math.random() - 0.5) * 50,
                        life: 0,
                        maxLife: 0.3,
                        color: stats.elementColor,
                        size: 3.5,
                        shape: 'spark'
                      }]);
                    }
                  }
                });

                setEnemies(prev => prev.map(en => {
                  if (hitSet.has(en.id)) {
                    if (en.hasShield && (en.shieldHitsRemaining || 0) > 0) {
                      setParticles(p => [...p, {
                        x: en.x, y: en.y - 18, vx: 0, vy: -25, life: 0, maxLife: 0.7, color: '#c084fc', size: 14, text: 'Bouclier !', fontSize: 13
                      }]);
                      return { ...en, shieldHitsRemaining: (en.shieldHitsRemaining || 1) - 1 };
                    }

                    let finalDmg = tower.damage;
                    if (en.effects.armorShredPercent) finalDmg *= (1 + en.effects.armorShredPercent);
                    tower.totalDamageDealt += finalDmg;
                    statsRef.current.totalDamageDealt += finalDmg;
                    if (finalDmg >= en.hp) tower.totalKills += 1;

                    return {
                      ...en,
                      hp: en.hp - finalDmg
                    };
                  }
                  return en;
                }));
              }

            }

          }
        });

        // --- D. UPDATE PROJECTILES ---
        setProjectiles(prevProj => {
          const activeProj: Projectile[] = [];

          prevProj.forEach(proj => {
            let tX = proj.targetX;
            let tY = proj.targetY;
            if (proj.targetEnemyId) {
              const ten = enemies.find(e => e.id === proj.targetEnemyId);
              if (ten) {
                tX = ten.x;
                tY = ten.y;
              }
            }

            const dx = tX - proj.currentX;
            const dy = tY - proj.currentY;
            const dist = Math.hypot(dx, dy);
            const step = proj.speed * delta;

            if (dist <= step || dist < 12) {
              // Impact
              if (proj.type === 'fire' || proj.type === 'meteor') {
                soundEngine.playExplosion();
                triggerShake(proj.type === 'meteor' ? 20 : 8);
                const radius = proj.aoeRadius || 80;
                
                for (let i = 0; i < (proj.type === 'meteor' ? 45 : 20); i++) {
                  const ang = (i / (proj.type === 'meteor' ? 45 : 20)) * Math.PI * 2;
                  const spd = proj.type === 'meteor' ? 160 : 90;
                  setParticles(p => [...p, {
                    x: tX,
                    y: tY,
                    vx: Math.cos(ang) * spd * (0.5 + Math.random() * 0.5),
                    vy: Math.sin(ang) * spd * (0.5 + Math.random() * 0.5),
                    life: 0,
                    maxLife: proj.type === 'meteor' ? 0.8 : 0.45,
                    color: i % 2 === 0 ? '#f97316' : '#f59e0b',
                    size: proj.type === 'meteor' ? 8 : 5.5,
                    shape: i % 3 === 0 ? 'ring' : 'spark'
                  }]);
                }

                setEnemies(prev => prev.map(en => {
                  const d = Math.hypot(en.x - tX, en.y - tY);
                  if (d <= radius) {
                    if (en.hasShield && (en.shieldHitsRemaining || 0) > 0) {
                      return { ...en, shieldHitsRemaining: (en.shieldHitsRemaining || 1) - 1 };
                    }

                    let finalDmg = proj.damage;
                    if (en.effects.armorShredPercent) finalDmg *= (1 + en.effects.armorShredPercent);
                    statsRef.current.totalDamageDealt += finalDmg;

                    towers.forEach(tw => {
                      if (tw.type === 'fire' && Math.hypot(axialToPixel(tw.q, tw.r, HEX_SIZE).x - proj.startX, axialToPixel(tw.q, tw.r, HEX_SIZE).y - proj.startY) < 10) {
                        tw.totalDamageDealt += finalDmg;
                        if (finalDmg >= en.hp) tw.totalKills += 1;
                      }
                    });

                    return {
                      ...en,
                      hp: en.hp - finalDmg,
                      effects: proj.customEffects?.ignite ? {
                        ...en.effects,
                        burnDamage: 14,
                        burnEndTime: now + 3000
                      } : en.effects
                    };
                  }
                  return en;
                }));

              } else if (proj.type === 'earth') {
                soundEngine.playEnemyHit();
                for (let i = 0; i < 14; i++) {
                  setParticles(p => [...p, {
                    x: tX, y: tY, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 0, maxLife: 0.4, color: '#10b981', size: 4.5, shape: 'spark'
                  }]);
                }

                setEnemies(prev => prev.map(en => {
                  if (en.id === proj.targetEnemyId || Math.hypot(en.x - tX, en.y - tY) <= (proj.aoeRadius || 45)) {
                    if (en.hasShield && (en.shieldHitsRemaining || 0) > 0) {
                      return { ...en, shieldHitsRemaining: (en.shieldHitsRemaining || 1) - 1 };
                    }

                    let finalDmg = proj.damage;
                    if (en.effects.armorShredPercent) finalDmg *= (1 + en.effects.armorShredPercent);
                    statsRef.current.totalDamageDealt += finalDmg;

                    towers.forEach(tw => {
                      if (tw.type === 'earth' && Math.hypot(axialToPixel(tw.q, tw.r, HEX_SIZE).x - proj.startX, axialToPixel(tw.q, tw.r, HEX_SIZE).y - proj.startY) < 10) {
                        tw.totalDamageDealt += finalDmg;
                        if (finalDmg >= en.hp) tw.totalKills += 1;
                      }
                    });

                    return {
                      ...en,
                      hp: en.hp - finalDmg,
                      effects: proj.customEffects?.armorShred ? {
                        ...en.effects,
                        armorShredPercent: proj.customEffects.armorShred,
                        armorShredEndTime: now + 5000
                      } : en.effects
                    };
                  }
                  return en;
                }));

                setParticles(p => [...p, {
                  x: tX, y: tY - 20, vx: 0, vy: -30, life: 0, maxLife: 0.9, color: '#10b981', size: 14, text: 'Armure Brisée !', fontSize: 13
                }]);
              }
            } else {
              const angle = Math.atan2(dy, dx);
              const cX = proj.currentX + Math.cos(angle) * step;
              const cY = proj.currentY + Math.sin(angle) * step;

              if (Math.random() < 0.65) {
                setParticles(p => [...p, {
                  x: cX + (Math.random() - 0.5) * 8,
                  y: cY + (Math.random() - 0.5) * 8,
                  vx: -Math.cos(angle) * 25,
                  vy: -Math.sin(angle) * 25,
                  life: 0,
                  maxLife: 0.3,
                  color: proj.color,
                  size: 3.5,
                  shape: 'spark'
                }]);
              }

              activeProj.push({
                ...proj,
                currentX: cX,
                currentY: cY,
                targetX: tX,
                targetY: tY
              });
            }
          });

          return activeProj;
        });

      }

      // 2. UPDATE PARTICLES & AMBIENT FIREFLIES
      setParticles(prevPart => {
        return prevPart
          .map(part => ({
            ...part,
            x: part.x + part.vx * dt,
            y: part.y + part.vy * dt,
            life: part.life + dt
          }))
          .filter(part => part.life < part.maxLife);
      });

      ambientFireflies.current.forEach(fly => {
        fly.x += fly.vx * dt * fly.speed;
        fly.y += fly.vy * dt * fly.speed;
        if (fly.x > 1600) fly.x = -400;
        if (fly.x < -400) fly.x = 1600;
        if (fly.y > 1600) fly.y = -400;
        if (fly.y < -400) fly.y = 1600;
      });

      // 3. ACTUAL HIGH-FIDELITY CANVAS RENDERING
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          
          // Premium Level Background
          ctx.fillStyle = level.palette.bg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Subtle ambient glowing radial fog at map center
          const radialBg = ctx.createRadialGradient(
            camera.panX, camera.panY, 10,
            camera.panX, camera.panY, (level.gridRadius * HEX_SIZE * 2.5) * camera.scale
          );
          radialBg.addColorStop(0, `${level.palette.accent}12`);
          radialBg.addColorStop(0.6, `${level.palette.tileHover}08`);
          radialBg.addColorStop(1, 'transparent');
          ctx.fillStyle = radialBg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Grid lines
          ctx.strokeStyle = level.palette.gridLine;
          ctx.lineWidth = 1;
          const bgGridSpacing = 65 * camera.scale;
          const offsetX = camera.panX % bgGridSpacing;
          const offsetY = camera.panY % bgGridSpacing;
          for (let x = offsetX; x < canvas.width; x += bgGridSpacing) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
          }
          for (let y = offsetY; y < canvas.height; y += bgGridSpacing) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
          }

          // Decay & compute screen shake offset
          if (shakeRef.current.intensity > 0.1) {
            shakeRef.current.intensity *= 0.85;
            shakeRef.current.x = (Math.random() - 0.5) * shakeRef.current.intensity;
            shakeRef.current.y = (Math.random() - 0.5) * shakeRef.current.intensity;
          } else {
            shakeRef.current.intensity = 0;
            shakeRef.current.x = 0;
            shakeRef.current.y = 0;
          }

          // Camera Transform (with optional screen shake)
          ctx.translate(camera.panX + shakeRef.current.x, camera.panY + shakeRef.current.y);
          ctx.scale(camera.scale, camera.scale);

          // Helper to draw clean vector Hexagons
          const drawHexPolygon = (x: number, y: number, radius: number = HEX_SIZE) => {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              const angle = ((2 * i - 1) * Math.PI) / 6;
              const px = x + radius * Math.cos(angle);
              const py = y + radius * Math.sin(angle);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
          };

          const envMagma = level.environmentalTiles?.magma || [];
          const envIce = level.environmentalTiles?.ice || [];
          const envManaCrystal = level.environmentalTiles?.manaCrystal || [];

          // --- A. RENDER ALL HEX TILES ---
          grid.forEach(hex => {
            const key = getHexKey(hex.q, hex.r);
            const pos = axialToPixel(hex.q, hex.r, HEX_SIZE);
            const isHovered = hoveredCoordRef.current?.q === hex.q && hoveredCoordRef.current?.r === hex.r;
            const isSelected = selectedCoord?.q === hex.q && selectedCoord?.r === hex.r;

            drawHexPolygon(pos.x, pos.y, HEX_SIZE - 1.5);

            if (hex.q === -level.gridRadius && hex.r === 0) {
              // SPAWN PORTAL
              ctx.fillStyle = '#0f172a'; ctx.fill();
              ctx.strokeStyle = level.palette.accent; ctx.lineWidth = 3; ctx.stroke();

              ctx.save();
              ctx.translate(pos.x, pos.y);
              ctx.rotate((now / 1200) * (isPaused ? 0 : 1));
              ctx.strokeStyle = `${level.palette.accent}90`;
              ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
              ctx.rotate(Math.PI / 3);
              ctx.strokeStyle = '#c084fc90';
              ctx.beginPath(); ctx.ellipse(0, 0, 32, 16, 0, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();

              ctx.fillStyle = level.palette.accent;
              ctx.font = 'bold 12px font-mono';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('PORTAIL', pos.x, pos.y);
            } else if (hex.q === level.gridRadius && hex.r === 0) {
              // CASTLE / Runic Citadel
              ctx.fillStyle = '#1e1b4b'; ctx.fill();
              ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5; ctx.stroke();

              // Majestic Citadel
              ctx.fillStyle = '#f59e0b';
              ctx.beginPath(); ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();

              ctx.fillStyle = '#ffffff';
              ctx.font = 'bold 18px "Cinzel"';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('🏰', pos.x, pos.y);
            } else if (rubbleKeys.has(key)) {
              // Rubble Vectors
              ctx.fillStyle = '#0f172a'; ctx.fill();
              ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5; ctx.stroke();

              ctx.save();
              ctx.strokeStyle = `${level.palette.accent}70`;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(pos.x - 16, pos.y - 12);
              ctx.lineTo(pos.x - 4, pos.y + 6);
              ctx.lineTo(pos.x + 14, pos.y - 10);
              ctx.stroke();

              ctx.strokeStyle = '#f9731680';
              ctx.beginPath();
              ctx.moveTo(pos.x + 6, pos.y + 6);
              ctx.lineTo(pos.x + 16, pos.y + 16);
              ctx.stroke();

              ctx.fillStyle = '#64748b';
              ctx.fillRect(pos.x - 14, pos.y + 8, 9, 9);
              ctx.fillRect(pos.x + 8, pos.y - 16, 8, 7);
              ctx.restore();
            } else if (envMagma.some(m => m.q === hex.q && m.r === hex.r)) {
              // Magma Environmental Hazard tile
              ctx.fillStyle = '#450a0a'; ctx.fill();
              ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.stroke();
              
              ctx.save();
              ctx.translate(pos.x, pos.y);
              ctx.fillStyle = '#ea580c';
              ctx.beginPath(); ctx.arc(-10, -10, 4 + Math.sin(now / 300) * 2, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(12, 10, 5 + Math.cos(now / 400) * 2, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            } else if (envIce.some(ic => ic.q === hex.q && ic.r === hex.r)) {
              // Ice Environmental Hazard tile
              ctx.fillStyle = '#0c4a6e'; ctx.fill();
              ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
              
              ctx.save();
              ctx.translate(pos.x, pos.y);
              ctx.fillStyle = '#bae6fd40';
              drawHexPolygon(0, 0, HEX_SIZE - 12); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.font = '12px font-mono'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText('❄️', 0, 0);
              ctx.restore();
            } else if (envManaCrystal.some(mc => mc.q === hex.q && mc.r === hex.r)) {
              // Mana Crystal
              ctx.fillStyle = level.palette.tileBase; ctx.fill();
              ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 2.5; ctx.stroke();

              ctx.save();
              ctx.translate(pos.x, pos.y);
              ctx.fillStyle = '#06b6d4';
              ctx.beginPath();
              ctx.moveTo(0, -22); ctx.lineTo(14, 0); ctx.lineTo(0, 22); ctx.lineTo(-14, 0);
              ctx.fill();
              ctx.fillStyle = '#a5f3fc';
              ctx.beginPath();
              ctx.moveTo(0, -12); ctx.lineTo(7, 0); ctx.lineTo(0, 12); ctx.lineTo(-7, 0);
              ctx.fill();
              ctx.restore();
            } else {
              // Standard Energy Slate Tile
              ctx.fillStyle = level.palette.tileBase; 
              ctx.fill();

              drawHexPolygon(pos.x, pos.y, HEX_SIZE - 4);
              ctx.strokeStyle = level.palette.gridLine;
              ctx.lineWidth = 1;
              ctx.stroke();

              // Highlights
              if (isSelected) {
                drawHexPolygon(pos.x, pos.y, HEX_SIZE - 1.5);
                ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5; ctx.stroke();
                ctx.fillStyle = '#f59e0b20'; ctx.fill();
              } else if (isHovered) {
                drawHexPolygon(pos.x, pos.y, HEX_SIZE - 1.5);
                ctx.strokeStyle = level.palette.tileHover; ctx.lineWidth = 2.5; ctx.stroke();
                ctx.fillStyle = `${level.palette.tileHover}20`; ctx.fill();
              }
            }
          });

          // --- B. ENEMY PATH VISUALIZATION ---
          if (enemies.length > 0) {
            const firstEnemy = enemies[0];
            ctx.save();
            ctx.beginPath();
            firstEnemy.path.forEach((pStep, idx) => {
              const pPix = axialToPixel(pStep.q, pStep.r, HEX_SIZE);
              if (idx === 0) ctx.moveTo(pPix.x, pPix.y);
              else ctx.lineTo(pPix.x, pPix.y);
            });
            ctx.strokeStyle = `${level.palette.tileHover}40`;
            ctx.lineWidth = 4.5;
            ctx.setLineDash([10, 10]);
            ctx.lineDashOffset = -(now / 45) % 20;
            ctx.stroke();
            ctx.restore();
          }

          // --- C. RENDER ALL TOWERS ---
          towers.forEach(tower => {
            const pos = axialToPixel(tower.q, tower.r, HEX_SIZE);
            const stats = TOWER_DICTIONARY[tower.type];
            const isHoveredOrSelected = (hoveredCoordRef.current?.q === tower.q && hoveredCoordRef.current?.r === tower.r) || (selectedCoord?.q === tower.q && selectedCoord?.r === tower.r);

            // Range ring
            if (isHoveredOrSelected && settingsRef.current.showRangeOnHover) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(pos.x, pos.y, tower.range * HEX_SIZE, 0, Math.PI * 2);
              ctx.fillStyle = `${stats.elementColor}20`;
              ctx.fill();
              ctx.strokeStyle = stats.elementColor;
              ctx.lineWidth = 2.5;
              ctx.setLineDash([8, 8]);
              ctx.stroke();
              ctx.restore();
            }

            ctx.save();
            ctx.translate(pos.x, pos.y);

            // Evolution tier aura - grows more intense with level
            const tierScale = 1 + (tower.level - 1) * 0.18;
            if (tower.level >= 2) {
              const auraRadius = (HEX_SIZE - 4) * (1 + 0.12 * Math.sin(now / 350));
              const auraGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, auraRadius * 1.4);
              auraGrad.addColorStop(0, `${stats.elementColor}55`);
              auraGrad.addColorStop(1, 'transparent');
              ctx.fillStyle = auraGrad;
              ctx.beginPath();
              ctx.arc(0, 0, auraRadius * 1.4, 0, Math.PI * 2);
              ctx.fill();
            }

            // Tower Pedestal
            drawHexPolygon(0, 0, HEX_SIZE - 6);
            ctx.fillStyle = '#0f172a'; ctx.fill();
            ctx.strokeStyle = stats.elementColor;
            ctx.lineWidth = 3 + (tower.level - 1); ctx.stroke();

            ctx.scale(tierScale, tierScale);

            // Juicy Elemental Weapons
            if (tower.type === 'fire') {
              ctx.rotate((now / 800) * (isPaused ? 0 : 1));
              ctx.fillStyle = stats.elementColor;
              ctx.beginPath();
              ctx.moveTo(0, -20); ctx.lineTo(14, 0); ctx.lineTo(0, 20); ctx.lineTo(-14, 0);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.moveTo(0, -12); ctx.lineTo(7, 0); ctx.lineTo(0, 12); ctx.lineTo(-7, 0);
              ctx.fill();
            } else if (tower.type === 'ice') {
              ctx.fillStyle = stats.elementColor;
              ctx.beginPath();
              ctx.moveTo(-12, 16); ctx.lineTo(0, -24); ctx.lineTo(12, 16);
              ctx.closePath(); ctx.fill();
              
              ctx.rotate(-(now / 1000) * (isPaused ? 0 : 1));
              ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.ellipse(0, -6, 18, 7, 0, 0, Math.PI * 2); ctx.stroke();
            } else if (tower.type === 'lightning') {
              ctx.fillStyle = '#7e22ce';
              ctx.fillRect(-15, -18, 9, 36);
              ctx.fillRect(6, -18, 9, 36);
              
              ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-6, (Math.random() - 0.5) * 12);
              ctx.lineTo(0, (Math.random() - 0.5) * 18);
              ctx.lineTo(6, (Math.random() - 0.5) * 12);
              ctx.stroke();
            } else if (tower.type === 'earth') {
              drawHexPolygon(0, 0, 18);
              ctx.fillStyle = stats.elementColor; ctx.fill();
              ctx.strokeStyle = '#6ee7b7'; ctx.lineWidth = 2.5; ctx.stroke();
              
              ctx.fillStyle = '#ecfdf5';
              ctx.beginPath(); ctx.arc(0, 0, 6 + Math.sin(now / 250) * 2, 0, Math.PI * 2); ctx.fill();
            } else if (tower.type === 'support') {
              ctx.rotate(-(now / 1200) * (isPaused ? 0 : 1));
              ctx.strokeStyle = stats.elementColor;
              ctx.lineWidth = 3.5;
              drawHexPolygon(0, 0, 24); ctx.stroke();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
            }

            ctx.restore();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px font-mono';
            ctx.textAlign = 'center';
            ctx.fillText('★'.repeat(tower.level), pos.x, pos.y + 18);
          });

          // --- D. RENDER ALL ENEMIES (with tier, animations, effects) ---
          enemies.forEach(enemy => {
            const visualData = ENEMY_DICTIONARY[enemy.type];
            const tierData = TIER_DATA[enemy.tier];
            const timeSinceSpawn = (now - enemy.spawnTime) / 1000;
            const spawnProgress = Math.min(1, timeSinceSpawn / 0.3); // 0.3s spawn animation
            const spawnScale = spawnProgress;
            const spawnAlpha = spawnProgress;

            ctx.save();
            ctx.globalAlpha = spawnAlpha;

            // Animation style offset
            let wobbleX = 0, wobbleY = 0;
            const animTime = (now / 1000) + enemy.animationOffset;
            if (!isPaused) {
              if (visualData.animationStyle === 'nervous') {
                // Quick jitter for goblins
                wobbleX = Math.sin(animTime * 12) * 1.5;
                wobbleY = Math.sin(animTime * 15) * 1.2;
              } else if (visualData.animationStyle === 'heavy') {
                // Slow breathing for orcs
                wobbleY = Math.sin(animTime * 1.5) * 1.8;
              } else if (visualData.animationStyle === 'float') {
                // Gentle float for wraiths
                wobbleY = Math.sin(animTime * 2) * 3;
                wobbleX = Math.sin(animTime * 1.3) * 1.5;
              } else if (visualData.animationStyle === 'stomp') {
                // Stomp for golems
                wobbleY = Math.abs(Math.sin(animTime * 2)) * -1.5;
              } else if (visualData.animationStyle === 'majestic') {
                // Majestic pulse for bosses
                wobbleY = Math.sin(animTime * 1.2) * 2;
              }
            }

            ctx.translate(enemy.x + wobbleX, enemy.y + wobbleY);
            ctx.scale(spawnScale, spawnScale);

            // === TIER-BASED AURA ===
            if (tierData.auraIntensity > 0) {
              const auraPulse = 1 + Math.sin(now / 300) * 0.15;
              const auraRadius = enemy.size * 2.2 * auraPulse;
              const auraGrad = ctx.createRadialGradient(0, 0, enemy.size * 0.5, 0, 0, auraRadius);
              auraGrad.addColorStop(0, `${tierData.color}00`);
              auraGrad.addColorStop(0.5, `${tierData.color}${Math.round(tierData.auraIntensity * 80).toString(16).padStart(2, '0')}`);
              auraGrad.addColorStop(1, `${tierData.color}00`);
              ctx.fillStyle = auraGrad;
              ctx.beginPath();
              ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
              ctx.fill();
            }

            // === TIER-BASED ORNAMENT ===
            if (tierData.ornament === 'ring') {
              // Elite: rotating ring
              ctx.save();
              ctx.rotate(now / 1000);
              ctx.strokeStyle = tierData.color;
              ctx.lineWidth = 2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.arc(0, 0, enemy.size * 1.6, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            } else if (tierData.ornament === 'spikes') {
              // Champion: rotating spikes
              ctx.save();
              ctx.rotate(now / 800);
              ctx.strokeStyle = tierData.color;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const ang = (i * Math.PI * 2) / 8;
                ctx.moveTo(Math.cos(ang) * enemy.size * 1.3, Math.sin(ang) * enemy.size * 1.3);
                ctx.lineTo(Math.cos(ang) * enemy.size * 1.8, Math.sin(ang) * enemy.size * 1.8);
              }
              ctx.stroke();
              ctx.restore();
            }

            // === MAIN BODY ===
            ctx.fillStyle = enemy.color;
            ctx.strokeStyle = enemy.accentColor || '#ffffff';
            ctx.lineWidth = 2.5;

            if (enemy.shape === 'triangle') {
              const angle = Math.atan2(
                axialToPixel(enemy.targetQ, enemy.targetR, HEX_SIZE).y - enemy.y,
                axialToPixel(enemy.targetQ, enemy.targetR, HEX_SIZE).x - enemy.x
              );
              ctx.rotate(angle);
              ctx.beginPath();
              ctx.moveTo(enemy.size * 1.4, 0);
              ctx.lineTo(-enemy.size * 0.85, enemy.size * 0.85);
              ctx.lineTo(-enemy.size * 0.85, -enemy.size * 0.85);
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              // Inner eye/detail
              ctx.fillStyle = enemy.accentColor || '#fef08a';
              ctx.beginPath();
              ctx.arc(enemy.size * 0.3, 0, enemy.size * 0.2, 0, Math.PI * 2);
              ctx.fill();
            } else if (enemy.shape === 'pentagon') {
              ctx.beginPath();
              for (let i = 0; i < 5; i++) {
                const ang = (i * Math.PI * 2) / 5 - Math.PI / 2 + (now / 2000);
                const px = enemy.size * 1.25 * Math.cos(ang);
                const py = enemy.size * 1.25 * Math.sin(ang);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              // Inner marking
              ctx.fillStyle = enemy.accentColor || '#7c2d12';
              ctx.beginPath();
              ctx.arc(0, 0, enemy.size * 0.35, 0, Math.PI * 2);
              ctx.fill();
            } else if (enemy.shape === 'star') {
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const r = i % 2 === 0 ? enemy.size * 1.5 : enemy.size * 0.65;
                const ang = (i * Math.PI) / 4 + (now / 1500);
                const px = r * Math.cos(ang);
                const py = r * Math.sin(ang);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              // Inner glow
              ctx.fillStyle = enemy.accentColor || '#f0abfc';
              ctx.beginPath();
              ctx.arc(0, 0, enemy.size * 0.3, 0, Math.PI * 2);
              ctx.fill();

              // Magical Shield
              if (enemy.hasShield && (enemy.shieldHitsRemaining || 0) > 0) {
                ctx.strokeStyle = '#c084fc';
                ctx.lineWidth = 3.5;
                ctx.setLineDash([6, 3]);
                ctx.beginPath();
                ctx.arc(0, 0, enemy.size * 1.8, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = '#c084fc35';
                ctx.fill();
              }
            } else if (enemy.shape === 'octagon') {
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const ang = (i * Math.PI * 2) / 8 + (now / 3000);
                const px = enemy.size * 1.45 * Math.cos(ang);
                const py = enemy.size * 1.45 * Math.sin(ang);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              
              ctx.fillStyle = enemy.accentColor || '#f59e0b';
              ctx.beginPath(); ctx.arc(0, 0, enemy.size * 0.55, 0, Math.PI * 2); ctx.fill();
              
              // Cracks/fissures for golem
              ctx.strokeStyle = enemy.accentColor || '#fbbf24';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(-enemy.size * 0.5, -enemy.size * 0.3);
              ctx.lineTo(0, 0);
              ctx.lineTo(enemy.size * 0.4, enemy.size * 0.5);
              ctx.stroke();
            } else if (enemy.shape === 'crown') {
              // Boss with rotating halo
              ctx.save();
              ctx.rotate(now / 2000);
              ctx.beginPath();
              ctx.arc(0, 0, enemy.size * 1.6, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
              
              ctx.fillStyle = enemy.accentColor || '#fef08a';
              ctx.beginPath();
              for (let c = 0; c < 6; c++) {
                const cang = (c * Math.PI * 2) / 6;
                const cpx = enemy.size * 1.1 * Math.cos(cang);
                const cpy = enemy.size * 1.1 * Math.sin(cang);
                if (c === 0) ctx.moveTo(cpx, cpy);
                else ctx.lineTo(cpx, cpy);
              }
              ctx.closePath(); ctx.fill();
              ctx.restore();

              // Rotating halo
              ctx.save();
              ctx.rotate(now / 1000);
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 3;
              ctx.setLineDash([8, 4]);
              ctx.beginPath();
              ctx.arc(0, 0, enemy.size * 2.2, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // === STATUS EFFECT PARTICLES ===
            if (!isPaused && Math.random() < 0.15) {
              // Burn: flames rising
              if (enemy.effects.burnDamage && now < (enemy.effects.burnEndTime || 0)) {
                setParticles(p => [...p, {
                  x: enemy.x + wobbleX + (Math.random() - 0.5) * enemy.size,
                  y: enemy.y + wobbleY - enemy.size,
                  vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 20,
                  life: 0, maxLife: 0.5,
                  color: '#f97316', size: 3, shape: 'spark'
                }]);
              }
              // Slow: ice crystals
              if (enemy.effects.slowPercent && now < (enemy.effects.slowEndTime || 0)) {
                setParticles(p => [...p, {
                  x: enemy.x + wobbleX + (Math.random() - 0.5) * enemy.size * 1.5,
                  y: enemy.y + wobbleY + (Math.random() - 0.5) * enemy.size * 1.5,
                  vx: (Math.random() - 0.5) * 10, vy: 5,
                  life: 0, maxLife: 0.6,
                  color: '#06b6d4', size: 2, shape: 'spark'
                }]);
              }
              // Armor shred: fragments
              if (enemy.effects.armorShredPercent && now < (enemy.effects.armorShredEndTime || 0)) {
                setParticles(p => [...p, {
                  x: enemy.x + wobbleX + (Math.random() - 0.5) * enemy.size,
                  y: enemy.y + wobbleY,
                  vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 15,
                  life: 0, maxLife: 0.4,
                  color: '#94a3b8', size: 2.5, shape: 'spark'
                }]);
              }
            }

            // === TRAIL PARTICLES (type-specific) ===
            if (!isPaused && Math.random() < visualData.particleTrailRate * 0.01) {
              setParticles(p => [...p, {
                x: enemy.x + wobbleX + (Math.random() - 0.5) * enemy.size * 0.5,
                y: enemy.y + wobbleY + (Math.random() - 0.5) * enemy.size * 0.5,
                vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8,
                life: 0, maxLife: 0.4,
                color: visualData.particleTrailColor, size: 2, shape: 'spark'
              }]);
            }

            ctx.restore();

            // === HEALTH BAR (rendered after restore to avoid scaling) ===
            const barWidth = enemy.size * 2.5;
            const barHeight = 5;
            const barY = enemy.y + wobbleY - enemy.size - 18;
            const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);

            // Bar background
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(enemy.x + wobbleX - barWidth / 2, barY, barWidth, barHeight);

            // HP fill with gradient
            const hpColor = hpRatio > 0.6 ? '#10b981' : hpRatio > 0.3 ? '#f59e0b' : '#ef4444';
            ctx.fillStyle = hpColor;
            ctx.fillRect(enemy.x + wobbleX - barWidth / 2, barY, barWidth * hpRatio, barHeight);

            // Bar border (tier-colored)
            ctx.strokeStyle = tierData.color;
            ctx.lineWidth = 1;
            ctx.strokeRect(enemy.x + wobbleX - barWidth / 2, barY, barWidth, barHeight);

            // === TIER BADGE (above health bar) ===
            if (enemy.tier !== 'normal') {
              ctx.fillStyle = tierData.color;
              ctx.font = 'bold 10px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(tierData.label, enemy.x + wobbleX, barY - 4);
            }

            // === STATUS EFFECT ICONS ===
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            const iconY = enemy.y + wobbleY - enemy.size - 24;
            let iconOffset = 0;
            
            if (enemy.effects.burnDamage && now < (enemy.effects.burnEndTime || 0)) {
              ctx.fillText('🔥', enemy.x + wobbleX - 12 + iconOffset, iconY);
              iconOffset += 14;
            }
            if (enemy.effects.slowPercent && now < (enemy.effects.slowEndTime || 0)) {
              ctx.fillText('❄️', enemy.x + wobbleX - 12 + iconOffset, iconY);
              iconOffset += 14;
            }
            if (enemy.effects.armorShredPercent && now < (enemy.effects.armorShredEndTime || 0)) {
              ctx.fillText('🛡️', enemy.x + wobbleX - 12 + iconOffset, iconY);
            }
          });

          // --- E. RENDER PROJECTILES ---
          projectiles.forEach(proj => {
            ctx.save();
            ctx.fillStyle = proj.color;

            if (proj.type === 'fire') {
              ctx.beginPath(); ctx.arc(proj.currentX, proj.currentY, 9, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(proj.currentX, proj.currentY, 4.5, 0, Math.PI * 2); ctx.fill();
            } else if (proj.type === 'earth') {
              ctx.strokeStyle = '#059669'; ctx.lineWidth = 3.5;
              drawHexPolygon(proj.currentX, proj.currentY, 13);
              ctx.fill(); ctx.stroke();
            } else if (proj.type === 'meteor') {
              ctx.beginPath(); ctx.arc(proj.currentX, proj.currentY, 24, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4; ctx.stroke();
            }

            ctx.restore();
          });

          // --- F. RENDER PARTICLES & COMBAT TEXTS ---
          const vSettings = settingsRef.current;
          particles.forEach((part, pIdx) => {
            // Respect damage-numbers and particle-quality settings
            if (part.text && !vSettings.damageNumbers) return;
            if (!part.text && vSettings.particleQuality === 'faible' && pIdx % 2 === 0) return;

            ctx.save();

            if (part.text) {
              ctx.fillStyle = part.color;
              ctx.font = `bold ${part.fontSize || 15}px font-['Outfit',sans-serif]`;
              ctx.textAlign = 'center';
              ctx.shadowColor = '#000000';
              ctx.shadowBlur = 6;
              ctx.fillText(part.text, part.x, part.y);
            } else if (part.shape === 'ring') {
              ctx.strokeStyle = part.color;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(part.x, part.y, (part.life / part.maxLife) * part.size * 5, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.fillStyle = part.color;
              ctx.beginPath();
              ctx.arc(part.x, part.y, part.size * (1 - part.life / part.maxLife), 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.restore();
          });

          // --- G. RENDER AMBIENT FIREFLIES OVERLAY ---
          ambientFireflies.current.forEach(fly => {
            ctx.save();
            ctx.fillStyle = fly.color;
            ctx.shadowColor = fly.color;
            ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          });

          // Active spell targeting preview
          if (selectedSpellId === 'meteor' && hoveredCoordRef.current) {
            const hPix = axialToPixel(hoveredCoordRef.current.q, hoveredCoordRef.current.r, HEX_SIZE);
            ctx.save();
            ctx.beginPath();
            ctx.arc(hPix.x, hPix.y, 180, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(249,115,22,0.25)'; ctx.fill();
            ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3.5;
            ctx.setLineDash([10, 10]); ctx.stroke();
            ctx.restore();
          }

          ctx.restore();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [screenToWorld, setEnemies, setGold, setMana, setParticles, setProjectiles, setCastleHp, setSelectedCoord, onOpenTileMenu, selectedSpellId, onCastSpellTarget, statsRef, onWaveComplete, isTowerBoostActive, level]);

  return (
    <div className="relative flex-1 w-full h-full overflow-hidden select-none bg-slate-950">
      <canvas
        ref={canvasRef}
        width={typeof window !== 'undefined' ? window.innerWidth : 1200}
        height={typeof window !== 'undefined' ? window.innerHeight : 800}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />
    </div>
  );
};
