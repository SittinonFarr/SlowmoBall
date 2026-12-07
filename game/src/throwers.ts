/**
 * The thrower ring (GDD §9): placement, idle sway → wind-up telegraph →
 * throw, and the leading aim.
 *
 * A faithful port of the prototype's `rebuildThrowers` / `updateThrowers` /
 * `throwBall` math, split from the figures: this module is pure state —
 * no three, no DOM. Randomness (cooldown jitter, sway phase, aim spread)
 * is injected, so tests are deterministic and the caller owns the dice.
 *
 * Ticket 03 is wave 1: a fixed ring of straight throwers. The per-wave
 * count, ring rotation, and archetype mix join at tickets 05–06.
 */

import type { Config } from './config'

/** Injected randomness — the caller passes `Math.random`, tests pass fixed values. */
export type Rng = () => number

export interface ThrowerSim {
  index: number
  /** Ring angle in radians — also the figure's facing (it looks at the centre). */
  angle: number
  /** Ring position (throwers stand at `throwerRingRadius`, facing the centre). */
  x: number
  z: number
  state: 'idle' | 'windup'
  /** Wind-up timer (s); counts up to `telegraphTime`, then the throw fires. */
  t: number
  /** Cooldown remaining (s); burns only while idle. */
  cooldown: number
  /** Idle-sway phase (s); accrues every step, drives the arm micro-sway. */
  phase: number
  /** Arm release timer (s); counts down after a throw while the arm swings home. */
  releaseT: number
  /** Smoothed telegraph charge, 0…1 — drives the eye/crystal/glow telegraph. */
  charge: number
}

/**
 * Build the ring: `baseThrowers` throwers spaced evenly by 2π/n at
 * `throwerRingRadius` (GDD §9). The prototype's per-wave rotation offset is
 * zero at wave 1; ticket 05 rotates the ring.
 */
export function createThrowerRing(
  config: Pick<Config, 'baseThrowers' | 'throwerRingRadius' | 'baseThrowCooldown' | 'cooldownInitMin'>,
  rng: Rng,
): ThrowerSim[] {
  const n = config.baseThrowers
  const ring: ThrowerSim[] = []
  for (let j = 0; j < n; j++) {
    const angle = (j / n) * Math.PI * 2
    ring.push({
      index: j,
      angle,
      x: Math.sin(angle) * config.throwerRingRadius,
      z: Math.cos(angle) * config.throwerRingRadius,
      state: 'idle',
      t: 0,
      // Prototype: first cooldown lands somewhere in 0.3×–1.3× of base.
      cooldown: config.baseThrowCooldown * (config.cooldownInitMin + rng()),
      phase: rng() * 10,
      releaseT: 0,
      charge: 0,
    })
  }
  return ring
}

/**
 * One fixed step for the whole ring (prototype `updateThrowers`):
 * idle throwers burn cooldown, then wind up; winding throwers charge for
 * `telegraphTime` and fire `onThrow`, then cool down with fresh jitter.
 * Callers keep stepping this during the death beat — the world stays alive.
 */
export function stepThrowers(
  ring: ThrowerSim[],
  dt: number,
  config: Pick<
    Config,
    'telegraphTime' | 'baseThrowCooldown' | 'cooldownJitterMin' | 'cooldownJitterRange' | 'releaseTime' | 'chargeSmoothing'
  >,
  rng: Rng,
  onThrow: (thrower: ThrowerSim) => void,
): void {
  for (const thrower of ring) {
    thrower.phase += dt

    let targetCharge = 0
    if (thrower.state === 'windup') {
      thrower.t += dt
      targetCharge = Math.min(1, thrower.t / config.telegraphTime)
      if (thrower.t >= config.telegraphTime) {
        onThrow(thrower)
        thrower.state = 'idle'
        thrower.t = 0
        thrower.releaseT = config.releaseTime
        thrower.cooldown =
          config.baseThrowCooldown * (config.cooldownJitterMin + rng() * config.cooldownJitterRange)
      }
    } else {
      if (thrower.releaseT > 0) thrower.releaseT -= dt
      thrower.cooldown -= dt
      if (thrower.cooldown <= 0) {
        thrower.state = 'windup'
        thrower.t = 0
      }
    }

    thrower.charge += (targetCharge - thrower.charge) * Math.min(1, config.chargeSmoothing * dt)
  }
}

/** Where a throw leaves the thrower's hand (world space; the caller reads it off the figure). */
export interface ThrowOrigin {
  x: number
  y: number
  z: number
}

/**
 * The leading aim (GDD §9, prototype `throwBall`): aim at
 * `playerPos + playerVelocity × aimLead × flightTime`, with random
 * `aimSpread` jitter on the ground plane and 0.6× of it in height.
 * Returns a unit direction — well-timed dodges beat this prediction.
 */
export function aimThrow(
  origin: ThrowOrigin,
  player: { x: number; z: number; vx: number; vz: number },
  config: Pick<Config, 'aimLead' | 'aimSpread' | 'baseBallSpeed' | 'playerCoreHeight'>,
  rng: Rng,
): { x: number; y: number; z: number } {
  // Flight estimate from the current core position (distance floored at 1).
  const dist = Math.max(
    1,
    Math.hypot(player.x - origin.x, config.playerCoreHeight - origin.y, player.z - origin.z),
  )
  const flight = dist / config.baseBallSpeed

  const spread = config.aimSpread
  const aimX = player.x + player.vx * config.aimLead * flight + (rng() - 0.5) * 2 * spread
  const aimY = config.playerCoreHeight + (rng() - 0.5) * spread * 0.6
  const aimZ = player.z + player.vz * config.aimLead * flight + (rng() - 0.5) * 2 * spread

  const dx = aimX - origin.x
  const dy = aimY - origin.y
  const dz = aimZ - origin.z
  const length = Math.hypot(dx, dy, dz) || 1
  return { x: dx / length, y: dy / length, z: dz / length }
}
