/**
 * Tuning values for the real game.
 *
 * Starting numbers only, per GDD §23, seeded by `prototypes/slowmoball/config.js`
 * (the frozen prototype). Live-tunable values belong here, never inlined in logic.
 */

export interface Config {
  // Arena (GDD §23)
  arenaRadius: number
  /** Floor material colour — reads as a dark stage against the fog. Prototype-seeded. */
  floorColor: number
  /** Floor extends this far past the radius (the "apron" that fades into fog). Prototype-seeded. */
  arenaApron: number
  /** Ring radii as fractions of `arenaRadius`. Layout lives in config, per ticket 02. */
  arenaRingRatios: number[]
  /** Number of tick marks around the ring. Prototype-seeded (24). */
  arenaTickCount: number
  /** Fog colour — the floor fades into this instead of a hard edge. Prototype-seeded (0x05070c). */
  fogColor: number
  /** Exponential fog density. Prototype-seeded (0.026). */
  fogDensity: number

  // Dodging (GDD §6, §23)
  dodgeImpulse: number
  dodgeFriction: number
  centerSpring: number
  maxOffset: number

  // Camera (GDD §5, §23)
  cameraDistance: number
  cameraHeight: number
  cameraPitchMin: number
  cameraPitchMax: number
  mouseSensitivity: number

  // Throwing (GDD §9, §23)
  /** Ring radius the throwers stand on. Prototype-seeded (11). */
  throwerRingRadius: number
  /** Throwers in the ring at wave 1. Prototype-seeded (3); wave scaling joins at ticket 05. */
  baseThrowers: number
  /** Ball flight speed at wave 1. Prototype-seeded (9). */
  baseBallSpeed: number
  /** Seconds between throws at wave 1. Prototype-seeded (2.6). */
  baseThrowCooldown: number
  /** Wind-up telegraph duration. Prototype-seeded (0.45). */
  telegraphTime: number
  /** How much throws lead the player's dodge. Prototype-seeded (0.5). */
  aimLead: number
  /** Random aim jitter magnitude. Prototype-seeded (0.35). */
  aimSpread: number
  /** Arm return duration after a throw. Prototype-seeded (0.22). */
  releaseTime: number
  /** Initial cooldown factor floor: first cooldown = base × (this + rng). Prototype-seeded (0.3). */
  cooldownInitMin: number
  /** Post-throw cooldown factor floor: next = base × (this + rng × range). Prototype-seeded (0.75). */
  cooldownJitterMin: number
  /** Post-throw cooldown factor range. Prototype-seeded (0.5). */
  cooldownJitterRange: number
  /** Charge glow smoothing speed. Prototype-seeded (10). */
  chargeSmoothing: number

  // Balls & hit (GDD §8, §23)
  ballRadius: number
  /** Player hitbox radius; hit when within `hitRadius + ballRadius`. Prototype-seeded (0.8). */
  hitRadius: number
  /** Trail length, in seconds of flight. Prototype-seeded (0.5). */
  trailLength: number
  /** Aim/collision core height of the player. Prototype-seeded (0.95). */
  playerCoreHeight: number
  /** Balls are culled beyond `arenaRadius + this`. Prototype-seeded (9). */
  ballCullMargin: number
  /** Vertical cull band. Prototype-seeded (−4 … 30). */
  ballCullYMin: number
  ballCullYMax: number

  // Run lifecycle (GDD §6, §23; prototype)
  /** Real-time death-beat duration before the game-over screen. Prototype-seeded (1.0). */
  deathDelay: number
  /** Time scale eased toward while dying (GDD §6 death slow-mo). Prototype-seeded (0.12). */
  deathTimeScale: number
  /** Time-scale ease speed (GDD §23; slow-mo itself joins at ticket 04). */
  slowmoLerp: number

  // Engine (GDD §23)
  /** Fixed simulation step in seconds. */
  fixedStep: number
  /** Wall-clock delta cap per frame; protects the accumulator after hitches. Prototype-seeded (0.1). */
  frameDtCap: number
  /** Upper bound on simulation steps per frame; the anti-spiral guard. Prototype-seeded (240). */
  maxStepsPerFrame: number
}

export const CONFIG: Config = {
  // Arena
  arenaRadius: 14,
  floorColor: 0x0b0e16,
  arenaApron: 2.5,
  arenaRingRatios: [0.25, 0.45, 0.75, 1.0],
  arenaTickCount: 24,
  fogColor: 0x05070c,
  fogDensity: 0.026,

  // Dodging
  dodgeImpulse: 11,
  dodgeFriction: 6,
  centerSpring: 2.2,
  maxOffset: 3.2,

  // Camera
  cameraDistance: 7,
  cameraHeight: 3.4,
  cameraPitchMin: 0.12,
  cameraPitchMax: 0.9,
  mouseSensitivity: 0.0032,

  // Throwing
  throwerRingRadius: 11,
  baseThrowers: 3,
  baseBallSpeed: 9,
  baseThrowCooldown: 2.6,
  telegraphTime: 0.45,
  aimLead: 0.5,
  aimSpread: 0.35,
  releaseTime: 0.22,
  cooldownInitMin: 0.3,
  cooldownJitterMin: 0.75,
  cooldownJitterRange: 0.5,
  chargeSmoothing: 10,

  // Balls & hit
  ballRadius: 0.45,
  hitRadius: 0.8,
  trailLength: 0.5,
  playerCoreHeight: 0.95,
  ballCullMargin: 9,
  ballCullYMin: -4,
  ballCullYMax: 30,

  // Run lifecycle
  deathDelay: 1.0,
  deathTimeScale: 0.12,
  slowmoLerp: 8,

  // Engine
  fixedStep: 1 / 60,
  frameDtCap: 0.1,
  maxStepsPerFrame: 240,
}