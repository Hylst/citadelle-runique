import { HexCoord, TargetPriority, TowerStats, TowerType } from '../types';

export const HEX_SIZE = 42; // Radius in pixels
export const GRID_RADIUS = 6; // Beautiful 127-tile Heroic Fantasy Arena

export function getHexKey(q: number, r: number): string {
  return `${q},${r}`;
}

export function parseHexKey(key: string): HexCoord {
  const [q, r] = key.split(',').map(Number);
  return { q, r };
}

export function axialToPixel(q: number, r: number, size: number = HEX_SIZE): { x: number; y: number } {
  const x = size * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r);
  const y = size * ((3 / 2) * r);
  return { x, y };
}

export function pixelToAxial(x: number, y: number, size: number = HEX_SIZE): HexCoord {
  const qFloat = (Math.sqrt(3) / 3 * x - 1 / 3 * y) / size;
  const rFloat = ((2 / 3) * y) / size;
  return axialRound(qFloat, rFloat);
}

export function axialRound(q: number, r: number): HexCoord {
  let qCube = q;
  let rCube = r;
  let sCube = -q - r;

  let rq = Math.round(qCube);
  let rr = Math.round(rCube);
  let rs = Math.round(sCube);

  const qDiff = Math.abs(rq - qCube);
  const rDiff = Math.abs(rr - rCube);
  const sDiff = Math.abs(rs - sCube);

  if (qDiff > rDiff && qDiff > sDiff) {
    rq = -rr - rs;
  } else if (rDiff > sDiff) {
    rr = -rq - rs;
  } else {
    rs = -rq - rr;
  }

  return { q: rq, r: rr };
}

export function getHexDistance(a: HexCoord, b: HexCoord): number {
  return (
    Math.abs(a.q - b.q) +
    Math.abs(a.q + a.r - b.q - b.r) +
    Math.abs(a.r - b.r)
  ) / 2;
}

export function getHexNeighbors(coord: HexCoord): HexCoord[] {
  return [
    { q: coord.q + 1, r: coord.r },
    { q: coord.q + 1, r: coord.r - 1 },
    { q: coord.q, r: coord.r - 1 },
    { q: coord.q - 1, r: coord.r },
    { q: coord.q - 1, r: coord.r + 1 },
    { q: coord.q, r: coord.r + 1 }
  ];
}

export function generateHoneycombGrid(radius: number = GRID_RADIUS): HexCoord[] {
  const grid: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      grid.push({ q, r });
    }
  }
  return grid;
}

/**
 * Shortest Path using basic Grid-Neighbor Array Check (BFS)
 */
export function findShortestPath(
  startCoord: HexCoord,
  targetCoord: HexCoord,
  blockedKeys: Set<string>,
  validGridKeys: Set<string>
): HexCoord[] | null {
  const startKey = getHexKey(startCoord.q, startCoord.r);
  const targetKey = getHexKey(targetCoord.q, targetCoord.r);

  if (startKey === targetKey) return [startCoord];
  if (!validGridKeys.has(startKey) || !validGridKeys.has(targetKey)) return null;
  if (blockedKeys.has(targetKey)) return null;

  const queue: HexCoord[] = [startCoord];
  const visited = new Set<string>();
  visited.add(startKey);

  const cameFrom = new Map<string, HexCoord>();

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currKey = getHexKey(current.q, current.r);

    if (currKey === targetKey) {
      // Reconstruct path
      const path: HexCoord[] = [];
      let stepKey: string | undefined = currKey;
      while (stepKey && stepKey !== startKey) {
        const stepCoord = parseHexKey(stepKey);
        path.unshift(stepCoord);
        const parent = cameFrom.get(stepKey);
        stepKey = parent ? getHexKey(parent.q, parent.r) : undefined;
      }
      path.unshift(startCoord);
      return path;
    }

    const neighbors = getHexNeighbors(current);
    for (const n of neighbors) {
      const nKey = getHexKey(n.q, n.r);
      if (validGridKeys.has(nKey) && !blockedKeys.has(nKey) && !visited.has(nKey)) {
        visited.add(nKey);
        cameFrom.set(nKey, current);
        queue.push(n);
      }
    }
  }

  return null; // Path completely blocked
}

export const TOWER_DICTIONARY: Record<TowerType, TowerStats> = {
  fire: {
    type: 'fire',
    name: 'Spire de Feu',
    description: 'Projette des boules de feu explosives à dégâts de zone. Enflamme les ennemis (dégâts continus).',
    lore: 'Forgée dans le cœur des volcans endormis, cette spire canalise la fureur primitive des flammes telluriques.',
    baseCost: 100,
    upgradeCost: 125,
    range: 2.5,
    damage: 35,
    attackSpeed: 0.8,
    elementColor: '#f97316',
    iconName: 'Flame',
    tags: ['Zone', 'Combustion'],
    levels: [
      { name: 'Spire de Feu', damage: 35, range: 2.5, attackSpeed: 0.8, cost: 100 },
      { name: 'Bûcher Ardent', damage: 58, range: 2.75, attackSpeed: 0.95, cost: 125, ability: 'Combustion renforcée (+ dégâts de zone)' },
      { name: 'Inferno Primordial', damage: 92, range: 3.0, attackSpeed: 1.15, cost: 210, ability: 'Brasier Dévastateur : zone d\'explosion +40%' }
    ]
  },
  ice: {
    type: 'ice',
    name: 'Cristal Glaciaire',
    description: 'Tire des faisceaux de givre perçants. Ralentit la cible et les ennemis proches de 50% pendant 2.5s.',
    lore: 'Taillée dans le cœur glacé d\'un glacier éternel, elle fige le temps lui-même pour les imprudents.',
    baseCost: 90,
    upgradeCost: 110,
    range: 2.8,
    damage: 22,
    attackSpeed: 1.2,
    elementColor: '#06b6d4',
    iconName: 'Snowflake',
    tags: ['Contrôle', 'Ralentissement'],
    levels: [
      { name: 'Cristal Glaciaire', damage: 22, range: 2.8, attackSpeed: 1.2, cost: 90 },
      { name: 'Saphir de Givre', damage: 38, range: 3.0, attackSpeed: 1.4, cost: 110, ability: 'Gel Profond : ralentissement 65%' },
      { name: 'Cœur de l\'Hiver', damage: 62, range: 3.3, attackSpeed: 1.65, cost: 190, ability: 'Tempête Glaciale : ralentit toute la zone de frappe' }
    ]
  },
  lightning: {
    type: 'lightning',
    name: 'Obélisque de Foudre',
    description: 'Foudre chaotique instantanée qui ricoche sur 2 autres ennemis proches. Portée suprême.',
    lore: 'Érigée par les anciens dieux de l\'orage, elle libère la colère des cieux sur les intrus impénitents.',
    baseCost: 130,
    upgradeCost: 160,
    range: 3.5,
    damage: 48,
    attackSpeed: 0.65,
    elementColor: '#a855f7',
    iconName: 'Zap',
    tags: ['Chaîne', 'Longue Portée'],
    levels: [
      { name: 'Obélisque de Foudre', damage: 48, range: 3.5, attackSpeed: 0.65, cost: 130 },
      { name: 'Mât Tempétueux', damage: 78, range: 3.7, attackSpeed: 0.78, cost: 160, ability: 'Foudre Chaînon : 3 ricochets' },
      { name: 'Foudre Céleste', damage: 125, range: 4.0, attackSpeed: 0.92, cost: 270, ability: 'Orage Divin : 4 ricochets + dégâts de zone' }
    ]
  },
  earth: {
    type: 'earth',
    name: 'Pilier Tellurique',
    description: 'Lance des lourds rochers d\'énergie émeraude. Détruit l\'armure de l\'ennemi (+25% dégâts reçus).',
    lore: 'Née de la croûte terrestre sacrée, elle pulvérise aussi bien la chair que les armures les plus épaisses.',
    baseCost: 115,
    upgradeCost: 140,
    range: 2.2,
    damage: 65,
    attackSpeed: 0.5,
    elementColor: '#10b981',
    iconName: 'ShieldAlert',
    tags: ['Anti-Blindage', 'Frappe Lourde'],
    levels: [
      { name: 'Pilier Tellurique', damage: 65, range: 2.2, attackSpeed: 0.5, cost: 115 },
      { name: 'Bastion d\'Émeraude', damage: 105, range: 2.4, attackSpeed: 0.6, cost: 140, ability: 'Fracture : armure brisée +35%' },
      { name: 'Colosse de Granit', damage: 170, range: 2.6, attackSpeed: 0.72, cost: 235, ability: 'Séisme : étourdit brièvement les ennemis touchés' }
    ]
  },
  support: {
    type: 'support',
    name: 'Autel Runique',
    description: 'Autel de soutien tellurique. Confère +25% Vitesse d\'attaque et +15% Portée aux tours adjacentes.',
    lore: 'Un autel béni où s\'inscrivent les runes ancestrales, amplifiant la puissance de toute structure voisine.',
    baseCost: 150,
    upgradeCost: 200,
    range: 1.5,
    damage: 0,
    attackSpeed: 0,
    elementColor: '#eab308',
    iconName: 'Sparkles',
    tags: ['Aura', 'Boost'],
    levels: [
      { name: 'Autel Runique', damage: 0, range: 1.5, attackSpeed: 0, cost: 150 },
      { name: 'Sanctuaire Sacré', damage: 0, range: 1.8, attackSpeed: 0, cost: 200, ability: 'Bénédiction : +35% vitesse, +20% portée' },
      { name: 'Cœur de la Citadelle', damage: 0, range: 2.2, attackSpeed: 0, cost: 320, ability: 'Transcendance : +50% vitesse, génère du mana' }
    ]
  }
};

/**
 * Returns the upgrade cost to reach the NEXT level from the given current level.
 * Level 1 -> 2 uses levels[1].cost, Level 2 -> 3 uses levels[2].cost.
 */
export function getUpgradeCost(type: TowerType, currentLevel: number): number {
  const stats = TOWER_DICTIONARY[type];
  if (currentLevel >= 3) return 0;
  return stats.levels[currentLevel]?.cost || stats.upgradeCost;
}

export const TARGET_PRIORITY_LABELS: Record<TargetPriority, string> = {
  first: 'Plus Proche (Château)',
  strongest: 'Plus de PV',
  fastest: 'Plus Rapide',
  last: 'Plus Éloigné',
  weakest: 'Moins de PV'
} as Record<TargetPriority, string>;
