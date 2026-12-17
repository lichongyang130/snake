/* ============ Data-driven balance & tuning config ============
 * Central place for economy / gameplay numbers so they can later be
 * replaced by remote config without touching game logic.
 */
window.GameConfig = {
  version: '3.1.0',        // client build; compared against remote minVersion

  world: {
    size: 4200,
    foodCount: 620,
  },

  snake: {
    startSegs: 26,
    botSegsMin: 22,
    botSegsMax: 48,
    spacing: 9,
    radius: 13,
    speedBase: 148,
    turnRate: 5.0,
    boostSpeedMul: 1.78,     // steady-state speed multiplier while boosting
    boostEase: 7,            // how fast speed eases into/out of boost
    boostCostPerSec: 2.2,    // length burned per second while boosting
    boostCostEfficiency: 0.8, // multiplier per Efficiency Gene level
    boostDropEvery: 0.32,    // cost units between boost orb drops
    minBoostSegs: 16,
    maxSegs: 420,
    spawnGuard: 1.2,
  },

  food: {
    small: { r: 3.6, value: 0.34, score: 3 },
    big:   { r: 6.5, value: 1.1,  score: 9 },   // rare natural spawns
    bigChance: 0.06,
    boostDrop: { r: 5, value: 1.2, score: 7 },
    corpseDrop: { r: 5.2, value: 1.15, score: 8 },
    bossDrop: { r: 6, value: 1.4, score: 12 },
    bossDropCount: 22,
  },

  fieldEvents: {
    enabled: true,
    firstAt: 24,
    intervalMin: 38,
    intervalMax: 52,
    coinCount: 3,
    coinLifetime: 32,
  },

  runObjectives: {
    enabled: true,
  },

  combo: {
    windowSec: 4,
    rewards: { 5: 3, 10: 6, 20: 12 },
  },

  evolution: {
    firstAt: 350,
    step: 420,
    speedPerLevel: 0.10,
    magnetPerLevel: 0.35,
    shieldMax: 3,
    speedMax: 5,
    magnetMax: 5,
    efficiencyMax: 3,
    growthSegs: 15,
  },

  boss: {
    hp: 8,
    radius: 30,
    chaseTime: 3.4,
    warningTime: 1.05,
    dashTime: 0.75,
    recoverTime: 1.15,
    chaseSpeed: 88,
    dashSpeed: 330,
    recoverSpeed: 12,
    invuln: 1.4,
    scoreReward: 300,
    killCredit: 1,           // counts as one KO
  },

  bots: {
    count: 12,
    respawnDelay: 2.5,
  },

  economy: {
    killScore: 55,
    coinDivisor: 10,         // coins = max(coinMin, score / coinDivisor)
    coinMin: 10,
    evolutionCoins: 5,      // per gene chosen in a solo run
    bossCoins: 25,          // per Shadow Serpent defeated in a solo run
    weekendSoloCoins: 5,    // local UTC weekend practice bonus
  },

  camera: {
    baseView: 1180,          // world units visible across the shorter axis
    viewPerSeg: 2.1,
    viewMaxExtra: 760,
    followLambda: 5,
  },

  perf: {
    targetFps: 38,           // below this, auto quality reduction kicks in
    qualitySampleSec: 3,
  },

  /* Touch-control tuning (device matrix): the joystick reads these live. */
  touch: {
    joystickDeadzone: 8,     // px of stick travel before steering engages
    joystickMaxRatio: 0.32,  // knob travel as a fraction of the stick width
    minTargetPx: 44,         // minimum comfortable tap target (CSS enforces)
  },

  /* Arena modifiers: live-ops tunable through remote config. Off by default
   * so stock play is unchanged; flip movingWalls.enabled remotely to start
   * a limited-time modifier window. */
  arena: {
    modifiers: {
      movingWalls: {
        enabled: false,
        amplitude: 170,      // px each edge can slide inward
        periodSec: 26,       // full breathe-in/breathe-out cycle
        phase: 0,
      },
    },
  },
};
