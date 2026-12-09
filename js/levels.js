// Level data is kept separate so future phases can add all five levels here.
const levels = [
  {
    id: 1,
    name: "The Silent Room",
    width: 960,
    height: 540,
    collision: {
      bounds: {
        left: 24,
        top: 358,
        right: 936,
        bottom: 536
      },
      obstacles: [
        { x: 134, y: 244, width: 191, height: 121 }
      ]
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
    }
  }
];
