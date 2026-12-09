// Level data is kept separate so future phases can add all five levels here.
const obstacleLayouts = {
  silentBeginning: [
    { id: "dresser", type: "cabinet", x: 134, y: 244, width: 191, height: 121 },
    { id: "crate-a", type: "crate", x: 520, y: 477, width: 52, height: 34 },
    { id: "table-a", type: "broken-table", x: 705, y: 482, width: 78, height: 30 },
    { id: "debris-a", type: "debris", x: 852, y: 496, width: 44, height: 18 }
  ],
  shiftingWalls: [
    { id: "crate-b", type: "crate", x: 220, y: 480, width: 58, height: 36 },
    { id: "wall-b", type: "low-wall", x: 420, y: 476, width: 104, height: 40 },
    { id: "table-b", type: "broken-table", x: 670, y: 485, width: 92, height: 28 }
  ],
  watcher: [
    { id: "dresser-c", type: "cabinet", x: 130, y: 242, width: 190, height: 123 },
    { id: "shelf-c", type: "low-wall", x: 400, y: 520, width: 112, height: 44 },
    { id: "crate-c", type: "crate", x: 735, y: 481, width: 54, height: 35 }
  ],
  echoesOfFear: [
    { id: "table-d", type: "broken-table", x: 270, y: 480, width: 96, height: 30 },
    { id: "wall-d", type: "low-wall", x: 495, y: 520, width: 88, height: 48 },
    { id: "crate-d", type: "crate", x: 735, y: 484, width: 58, height: 34 },
    { id: "debris-d", type: "debris", x: 852, y: 500, width: 46, height: 16 }
  ],
  finalSilence: [
    { id: "crate-e", type: "crate", x: 180, y: 480, width: 60, height: 38 },
    { id: "wall-e", type: "low-wall", x: 350, y: 520, width: 96, height: 50 },
    { id: "table-e", type: "broken-table", x: 575, y: 482, width: 108, height: 30 },
    { id: "debris-e", type: "debris", x: 790, y: 498, width: 54, height: 18 }
  ]
};

const levels = [
  {
    id: 1,
    name: "The Silent Beginning",
    difficulty: { enemySpeedMultiplier: 1, hearingRangeMultiplier: 1 },
    width: 960,
    height: 540,
    playerSpawn: { x: 480, y: 460 },
    objective: "Reach the EXIT without being caught.",
    tutorial: "WASD / ARROWS MOVE · WALKING RAISES NOISE · SHIFT IS QUIETER · E HIDES",
    exit: {
      x: 900,
      y: 460,
      width: 52,
      height: 86,
      triggerRadius: 44
    },
    collision: {
      bounds: {
        left: 24,
        top: 358,
        right: 936,
        bottom: 536
      },
      obstacles: obstacleLayouts.silentBeginning
    },
    enemy: {
      spawn: { x: 680, y: 460 },
      patrolPoints: [
        { x: 390, y: 460 },
        { x: 680, y: 460 }
      ],
      width: 28,
      height: 50,
      patrolSpeed: 38,
      investigateSpeed: 58,
      chaseSpeed: 104,
      hearingRange: 340,
      silentHearingRange: 90,
      hearingThreshold: 6,
      silentHearingThreshold: 10,
      chaseNoiseThreshold: 30,
      chaseRange: 220,
      searchDuration: 2.6,
      maxInvestigateDuration: 10,
      catchRange: 24
    },
    hidingPlaces: [
      {
        id: "dresser-cupboard",
        label: "CUPBOARD",
        x: 276,
        y: 410,
        interactionRange: 58,
        safeDistance: 100,
        maxDuration: 6,
        cooldown: 12
      },
      {
        id: "broken-table",
        label: "UNDER TABLE",
        x: 744,
        y: 497,
        interactionRange: 64,
        safeDistance: 100,
        maxDuration: 6,
        cooldown: 12
      }
    ]
  },
  {
    id: 2,
    name: "Shifting Walls",
    difficulty: { enemySpeedMultiplier: 1.03, hearingRangeMultiplier: 1.02 },
    width: 1120,
    height: 630,
    playerSpawn: { x: 560, y: 520 },
    objective: "Reach either exit before the countdown ends.",
    tutorial: "SHIFT BETWEEN TWO EXITS · BROKEN GLASS AND METAL MAKE EXTRA NOISE",
    timeLimit: 150,
    exits: [
      { id: "west-exit", x: 54, y: 520, width: 52, height: 86, triggerRadius: 44 },
      { id: "east-exit", x: 1066, y: 520, width: 52, height: 86, triggerRadius: 44 }
    ],
    collision: {
      bounds: {
        left: 24,
        top: 420,
        right: 1096,
        bottom: 626
      },
      obstacles: obstacleLayouts.shiftingWalls.filter((obstacle) => obstacle.id !== "crate-b").concat([
        { id: "crate-west", type: "crate", x: 278, y: 566, width: 62, height: 42 },
        { id: "shift-wall-east", type: "low-wall", x: 790, y: 478, width: 116, height: 44 },
        { id: "locker-west", type: "cabinet", x: 176, y: 478, width: 54, height: 66 },
        { id: "locker-east", type: "cabinet", x: 948, y: 478, width: 54, height: 66 },
        { id: "debris-east", type: "debris", x: 1014, y: 576, width: 48, height: 20 }
      ])
    },
    shiftingWalls: [
      {
        obstacleId: "wall-b",
        interval: 9,
        positions: [
          { x: 420, y: 476 },
          { x: 420, y: 556 }
        ]
      },
      {
        obstacleId: "shift-wall-east",
        interval: 12,
        positions: [
          { x: 790, y: 478 },
          { x: 790, y: 558 }
        ]
      }
    ],
    floorSurfaces: [
      { id: "stone", label: "STONE", x: 24, y: 420, width: 220, height: 206, noiseMultiplier: 1, noisy: false },
      { id: "gravel", label: "GRAVEL", x: 244, y: 420, width: 240, height: 206, noiseMultiplier: 1.35, noisy: true },
      { id: "broken-glass", label: "BROKEN GLASS", x: 484, y: 420, width: 230, height: 206, noiseMultiplier: 2.2, noisy: true },
      { id: "metal", label: "RUSTED METAL", x: 714, y: 420, width: 230, height: 206, noiseMultiplier: 1.7, noisy: true },
      { id: "stone-east", label: "STONE", x: 944, y: 420, width: 152, height: 206, noiseMultiplier: 1, noisy: false }
    ],
    hidingPlaces: [
      {
        id: "west-locker",
        label: "LOCKER",
        x: 200,
        y: 540,
        interactionRange: 58,
        safeDistance: 120,
        maxDuration: 6,
        cooldown: 12,
        visual: { width: 52, height: 66 }
      },
      {
        id: "east-locker",
        label: "LOCKER",
        x: 974,
        y: 540,
        interactionRange: 58,
        safeDistance: 120,
        maxDuration: 6,
        cooldown: 12,
        visual: { width: 52, height: 66 }
      }
    ],
    enemy: {
      spawn: { x: 900, y: 474 },
      patrolPoints: [
        { x: 350, y: 474 },
        { x: 960, y: 474 }
      ],
      width: 32,
      height: 54,
      patrolSpeed: 44,
      investigateSpeed: 66,
      chaseSpeed: 116,
      hearingRange: 430,
      silentHearingRange: 110,
      hearingThreshold: 4,
      silentHearingThreshold: 8,
      chaseNoiseThreshold: 24,
      chaseRange: 270,
      searchDuration: 2.4,
      maxInvestigateDuration: 11,
      catchRange: 25
    }
  },
  {
    id: 3,
    name: "The Watcher",
    difficulty: { enemySpeedMultiplier: 1.06, hearingRangeMultiplier: 1.04 },
    width: 1120,
    height: 630,
    playerSpawn: { x: 560, y: 520 },
    objective: "Reach either exit without being seen.",
    tutorial: "BREAK THE WATCHER'S LINE OF SIGHT · E HIDES · SHIFT IS QUIETER",
    exits: [
      { id: "west-exit", x: 54, y: 520, width: 52, height: 86, triggerRadius: 44 },
      { id: "east-exit", x: 1066, y: 520, width: 52, height: 86, triggerRadius: 44 }
    ],
    collision: {
      bounds: {
        left: 24,
        top: 420,
        right: 1096,
        bottom: 626
      },
      obstacles: obstacleLayouts.watcher.concat([
        { id: "locker-west-c", type: "cabinet", x: 176, y: 478, width: 54, height: 66 },
        { id: "locker-east-c", type: "cabinet", x: 948, y: 478, width: 54, height: 66 }
      ])
    },
    hidingPlaces: [
      {
        id: "west-locker-c",
        label: "LOCKER",
        x: 200,
        y: 540,
        interactionRange: 58,
        safeDistance: 135,
        maxDuration: 6,
        cooldown: 12,
        visual: { width: 52, height: 66 }
      },
      {
        id: "east-locker-c",
        label: "LOCKER",
        x: 974,
        y: 540,
        interactionRange: 58,
        safeDistance: 135,
        maxDuration: 6,
        cooldown: 12,
        visual: { width: 52, height: 66 }
      }
    ],
    enemy: {
      spawn: { x: 960, y: 474 },
      patrolPoints: [
        { x: 350, y: 474 },
        { x: 960, y: 474 }
      ],
      width: 32,
      height: 54,
      patrolSpeed: 48,
      investigateSpeed: 74,
      chaseSpeed: 124,
      hearingRange: 480,
      silentHearingRange: 125,
      hearingThreshold: 5,
      silentHearingThreshold: 10,
      chaseNoiseThreshold: 27,
      chaseRange: 280,
      sightRange: 300,
      sightHalfAngle: 0.62,
      searchDuration: 2.8,
      maxInvestigateDuration: 12,
      catchRange: 25
    }
  },
  {
    id: 4,
    name: "Echoes of Fear",
    difficulty: { enemySpeedMultiplier: 1.1, hearingRangeMultiplier: 1.06 },
    width: 1120,
    height: 630,
    playerSpawn: { x: 560, y: 520 },
    objective: "Reach either exit while staying ahead of the echoes.",
    tutorial: "EACH STEP CARRIES FARTHER OVER GLASS AND METAL · ONE LOCKER",
    exits: [
      { id: "west-exit", x: 54, y: 520, width: 52, height: 86, triggerRadius: 44 },
      { id: "east-exit", x: 1066, y: 520, width: 52, height: 86, triggerRadius: 44 }
    ],
    collision: {
      bounds: {
        left: 24,
        top: 420,
        right: 1096,
        bottom: 626
      },
      obstacles: obstacleLayouts.echoesOfFear.concat([
        { id: "locker-west-d", type: "cabinet", x: 176, y: 478, width: 54, height: 66 }
      ])
    },
    floorSurfaces: [
      { id: "stone", label: "STONE", x: 24, y: 420, width: 200, height: 206, noiseMultiplier: 1, noisy: false },
      { id: "gravel", label: "LOOSE STONE", x: 224, y: 420, width: 230, height: 206, noiseMultiplier: 1.5, noisy: true },
      { id: "broken-glass", label: "ECHO GLASS", x: 454, y: 420, width: 230, height: 206, noiseMultiplier: 2.4, noisy: true },
      { id: "metal", label: "RUSTED METAL", x: 684, y: 420, width: 230, height: 206, noiseMultiplier: 1.9, noisy: true },
      { id: "stone-east", label: "STONE", x: 914, y: 420, width: 182, height: 206, noiseMultiplier: 1, noisy: false }
    ],
    hidingPlaces: [
      {
        id: "west-locker-d",
        label: "LOCKER",
        x: 200,
        y: 540,
        interactionRange: 58,
        safeDistance: 150,
        maxDuration: 4,
        cooldown: 20,
        visual: { width: 52, height: 66 }
      }
    ],
    enemies: [
      {
        spawn: { x: 350, y: 474 },
        patrolPoints: [
          { x: 120, y: 474 },
          { x: 500, y: 474 }
        ],
        width: 30,
        height: 52,
        patrolSpeed: 43,
        investigateSpeed: 68,
        chaseSpeed: 118,
        hearingRange: 390,
        silentHearingRange: 95,
        hearingThreshold: 4,
        silentHearingThreshold: 8,
        chaseNoiseThreshold: 24,
        chaseRange: 250,
        searchDuration: 2.6,
        maxInvestigateDuration: 11,
        catchRange: 24
      },
      {
        spawn: { x: 960, y: 474 },
        patrolPoints: [
          { x: 620, y: 474 },
          { x: 1040, y: 474 }
        ],
        width: 32,
        height: 54,
        patrolSpeed: 48,
        investigateSpeed: 74,
        chaseSpeed: 126,
        hearingRange: 420,
        silentHearingRange: 105,
        hearingThreshold: 4,
        silentHearingThreshold: 8,
        chaseNoiseThreshold: 25,
        chaseRange: 270,
        searchDuration: 2.4,
        maxInvestigateDuration: 12,
        catchRange: 25
      }
    ]
  },
  {
    id: 5,
    name: "The Final Silence",
    difficulty: { enemySpeedMultiplier: 1.14, hearingRangeMultiplier: 1.08 },
    width: 1120,
    height: 630,
    playerSpawn: { x: 500, y: 520 },
    objective: "Reach the final exit before the countdown ends.",
    tutorial: "THREE ECHOES LISTEN · SHIFTING WALLS CHANGE THE ROUTE · ONE LOCKER",
    timeLimit: 180,
    exit: {
      x: 1066,
      y: 520,
      width: 52,
      height: 86,
      triggerRadius: 44
    },
    collision: {
      bounds: {
        left: 24,
        top: 420,
        right: 1096,
        bottom: 626
      },
      obstacles: obstacleLayouts.finalSilence.concat([
        { id: "shift-wall-east-e", type: "low-wall", x: 770, y: 520, width: 100, height: 44 },
        { id: "locker-final", type: "cabinet", x: 176, y: 478, width: 54, height: 66 }
      ])
    },
    shiftingWalls: [
      {
        obstacleId: "wall-e",
        interval: 7,
        positions: [
          { x: 350, y: 520 },
          { x: 350, y: 560 }
        ]
      },
      {
        obstacleId: "shift-wall-east-e",
        interval: 10,
        positions: [
          { x: 770, y: 520 },
          { x: 770, y: 562 }
        ]
      }
    ],
    floorSurfaces: [
      { id: "stone", label: "STONE", x: 24, y: 420, width: 190, height: 206, noiseMultiplier: 1, noisy: false },
      { id: "gravel", label: "GRAVEL", x: 214, y: 420, width: 220, height: 206, noiseMultiplier: 1.6, noisy: true },
      { id: "broken-glass", label: "BROKEN GLASS", x: 434, y: 420, width: 238, height: 206, noiseMultiplier: 2.5, noisy: true },
      { id: "metal", label: "RUSTED METAL", x: 672, y: 420, width: 220, height: 206, noiseMultiplier: 2, noisy: true },
      { id: "stone-east", label: "STONE", x: 892, y: 420, width: 204, height: 206, noiseMultiplier: 1, noisy: false }
    ],
    hidingPlaces: [
      {
        id: "final-locker",
        label: "LOCKER",
        x: 200,
        y: 540,
        interactionRange: 58,
        safeDistance: 170,
        maxDuration: 3,
        cooldown: 24,
        visual: { width: 52, height: 66 }
      }
    ],
    enemies: [
      {
        spawn: { x: 330, y: 474 },
        patrolPoints: [
          { x: 100, y: 474 },
          { x: 440, y: 474 }
        ],
        width: 30,
        height: 52,
        patrolSpeed: 48,
        investigateSpeed: 76,
        chaseSpeed: 130,
        hearingRange: 410,
        silentHearingRange: 90,
        hearingThreshold: 4,
        silentHearingThreshold: 9,
        chaseNoiseThreshold: 25,
        chaseRange: 250,
        searchDuration: 2.5,
        maxInvestigateDuration: 12,
        catchRange: 24
      },
      {
        spawn: { x: 700, y: 474 },
        patrolPoints: [
          { x: 590, y: 474 },
          { x: 830, y: 474 }
        ],
        width: 32,
        height: 54,
        patrolSpeed: 50,
        investigateSpeed: 78,
        chaseSpeed: 132,
        hearingRange: 440,
        silentHearingRange: 105,
        hearingThreshold: 4,
        silentHearingThreshold: 9,
        chaseNoiseThreshold: 25,
        chaseRange: 270,
        sightRange: 240,
        sightHalfAngle: 0.58,
        searchDuration: 2.4,
        maxInvestigateDuration: 12,
        catchRange: 25
      },
      {
        spawn: { x: 1030, y: 474 },
        patrolPoints: [
          { x: 850, y: 474 },
          { x: 1070, y: 474 }
        ],
        width: 32,
        height: 54,
        patrolSpeed: 52,
        investigateSpeed: 80,
        chaseSpeed: 136,
        hearingRange: 440,
        silentHearingRange: 105,
        hearingThreshold: 4,
        silentHearingThreshold: 9,
        chaseNoiseThreshold: 25,
        chaseRange: 280,
        searchDuration: 2.4,
        maxInvestigateDuration: 12,
        catchRange: 25
      }
    ]
  }
];
