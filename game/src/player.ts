/**
 * The anchored dodge-step player (GDD §6).
 *
 * Positioning is the identity: the player is anchored to the arena centre and
 * never free-roams. There is no walk, no run, no held-key velocity — the only
 * way state ever gains velocity is {@link applyDodge}, one discrete impulse per
 * key press along the camera-relative basis. Each {@link stepPlayer} then
 * applies friction, the centre spring, integration, and a hard clamp at
 * `maxOffset`, in that order, exactly like the frozen prototype.
 */

import type { Config } from './config'

export interface PlayerState {
  /** Ground-plane position; (0, 0) is the arena centre. */
  x: number
  z: number
  vx: number
  vz: number
  /** Presses this run — a dodge counter for later HUD/stats use. */
  dodges: number
}

/** Camera-relative ground basis for a dodge press. */
export interface DodgeBasis {
  /** Unit forward (away from the camera), on the ground plane. */
  fx: number
  fz: number
  /** Unit right, 90° clockwise from forward. */
  rx: number
  rz: number
}

export type DodgeDirection = 'forward' | 'back' | 'left' | 'right'

export function createPlayerState(): PlayerState {
  return { x: 0, z: 0, vx: 0, vz: 0, dodges: 0 }
}

/** Add one dodge impulse along the camera-relative basis (prototype: `dodge()`). */
export function applyDodge(
  state: PlayerState,
  direction: DodgeDirection,
  basis: DodgeBasis,
  config: Pick<Config, 'dodgeImpulse'>,
): void {
  let dx = 0
  let dz = 0
  switch (direction) {
    case 'forward':
      dx = basis.fx
      dz = basis.fz
      break
    case 'back':
      dx = -basis.fx
      dz = -basis.fz
      break
    case 'left':
      dx = -basis.rx
      dz = -basis.rz
      break
    case 'right':
      dx = basis.rx
      dz = basis.rz
      break
  }
  state.vx += dx * config.dodgeImpulse
  state.vz += dz * config.dodgeImpulse
  state.dodges++
}

/**
 * One fixed simulation step: friction → centre spring → integrate → hard clamp
 * (prototype order, GDD §6). Mutates the state in place.
 */
export function stepPlayer(
  state: PlayerState,
  dt: number,
  config: Pick<Config, 'dodgeFriction' | 'centerSpring' | 'maxOffset'>,
): void {
  const decay = Math.max(0, 1 - config.dodgeFriction * dt)
  state.vx *= decay
  state.vz *= decay

  state.vx += -state.x * config.centerSpring * dt
  state.vz += -state.z * config.centerSpring * dt

  state.x += state.vx * dt
  state.z += state.vz * dt

  const offset = Math.hypot(state.x, state.z)
  const maxOffset = config.maxOffset
  if (offset > maxOffset) {
    const scale = maxOffset / offset
    state.x *= scale
    state.z *= scale
  }
}