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

  // Engine
  fixedStep: 1 / 60,
  frameDtCap: 0.1,
  maxStepsPerFrame: 240,
}