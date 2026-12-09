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
    { id: "shelf-c", type: "low-wall", x: 400, y: 472, width: 112, height: 44 },
    { id: "crate-c", type: "crate", x: 735, y: 481, width: 54, height: 35 }
  ],
  echoesOfFear: [
    { id: "table-d", type: "broken-table", x: 270, y: 480, width: 96, height: 30 },
    { id: "wall-d", type: "low-wall", x: 495, y: 470, width: 88, height: 48 },
    { id: "crate-d", type: "crate", x: 735, y: 484, width: 58, height: 34 },
    { id: "debris-d", type: "debris", x: 852, y: 500, width: 46, height: 16 }
  ],
  finalSilence: [
    { id: "crate-e", type: "crate", x: 180, y: 480, width: 60, height: 38 },
    { id: "wall-e", type: "low-wall", x: 350, y: 470, width: 96, height: 50 },
    { id: "table-e", type: "broken-table", x: 575, y: 482, width: 108, height: 30 },
    { id: "debris-e", type: "debris", x: 790, y: 498, width: 54, height: 18 }
  ]
};

const levels = [
  {
    id: 1,
    name: "The Silent Beginning",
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
  }
];
