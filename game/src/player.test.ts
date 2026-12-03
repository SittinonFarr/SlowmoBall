import { describe, expect, it } from 'vitest'
import type { Config } from './config'
import { CONFIG } from './config'
import { applyDodge, createPlayerState, stepPlayer } from './player'

// dodgeBasis(yaw = 0) is { fx: 0, fz: -1, rx: 1, rz: 0 } — forward looks down -Z,
// right is +X (locked by camera.test.ts). Player math stays camera-agnostic.
const BASIS0 = { fx: 0, fz: -1, rx: 1, rz: 0 }

describe('applyDodge', () => {
  it('adds one full impulse along the camera-relative basis per press', () => {
    const state = createPlayerState()
    applyDodge(state, 'forward', BASIS0, CONFIG)
    expect(state.vx).toBe(0)
    expect(state.vz).toBeCloseTo(-CONFIG.dodgeImpulse, 10)
    expect(state.dodges).toBe(1)

    applyDodge(state, 'right', BASIS0, CONFIG)
    expect(state.vx).toBeCloseTo(CONFIG.dodgeImpulse, 10)
    expect(state.vz).toBeCloseTo(-CONFIG.dodgeImpulse, 10)
    expect(state.dodges).toBe(2)

    const other = createPlayerState()
    applyDodge(other, 'back', BASIS0, CONFIG)
    applyDodge(other, 'left', BASIS0, CONFIG)
    expect(other.vx).toBeCloseTo(-CONFIG.dodgeImpulse, 10)
    expect(other.vz).toBeCloseTo(CONFIG.dodgeImpulse, 10)
  })
})

describe('stepPlayer — dodge-step physics (GDD §6)', () => {
  it('springs back to centre after a dodge impulse and never exceeds maxOffset', () => {
    const state = createPlayerState()
    applyDodge(state, 'forward', BASIS0, CONFIG)
    expect(state.vz).toBeCloseTo(-CONFIG.dodgeImpulse, 10)

    let maxOffsetSeen = 0
    // The friction+spring pair is overdamped (λ_slow ≈ 0.39/s): the visible slide
    // is ~0.5 s, the full drift home takes ~10 s of game time.
    for (let t = 0; t < 12; t += CONFIG.fixedStep) {
      stepPlayer(state, CONFIG.fixedStep, CONFIG)
      maxOffsetSeen = Math.max(maxOffsetSeen, Math.hypot(state.x, state.z))
    }

    expect(maxOffsetSeen).toBeGreaterThan(0) // the dodge actually moves
    expect(maxOffsetSeen).toBeLessThanOrEqual(CONFIG.maxOffset + 1e-9) // hard clamp
    expect(Math.hypot(state.x, state.z)).toBeLessThan(0.05) // spring won: back at centre
  })

  it('hard-clamps displacement at maxOffset no matter how many impulses stack', () => {
    const state = createPlayerState()
    for (let i = 0; i < 10; i++) applyDodge(state, 'right', BASIS0, CONFIG)
    expect(state.vx).toBeCloseTo(10 * CONFIG.dodgeImpulse, 10) // impulses stack; nothing eats them

    let maxOffsetSeen = 0
    for (let t = 0; t < 12; t += CONFIG.fixedStep) {
      stepPlayer(state, CONFIG.fixedStep, CONFIG)
      maxOffsetSeen = Math.max(maxOffsetSeen, Math.hypot(state.x, state.z))
    }

    expect(maxOffsetSeen).toBeLessThanOrEqual(CONFIG.maxOffset + 1e-9)
    expect(Math.hypot(state.x, state.z)).toBeLessThan(0.05)
  })

  it('decays velocity with dodgeFriction each step (slide, then decelerate)', () => {
    const state = createPlayerState()
    applyDodge(state, 'forward', BASIS0, CONFIG)
    const before = state.vz

    stepPlayer(state, CONFIG.fixedStep, CONFIG)

    // v' = v * (1 - friction * dt); spring adds nothing from the centre on step one.
    expect(state.vz).toBeCloseTo(before * (1 - CONFIG.dodgeFriction * CONFIG.fixedStep), 10)
    expect(state.z).toBeCloseTo(before * (1 - CONFIG.dodgeFriction * CONFIG.fixedStep) * CONFIG.fixedStep, 10)
  })

  it('pulls a displaced player back to centre by the centerSpring alone', () => {
    const state = createPlayerState()
    state.x = 3

    for (let t = 0; t < 12; t += CONFIG.fixedStep) {
      stepPlayer(state, CONFIG.fixedStep, CONFIG)
    }

    expect(Math.abs(state.x)).toBeLessThan(0.05)
    expect(Math.abs(state.vx)).toBeLessThan(0.05)
  })

  it('holds the clamp ring like a wall even while flying outward', () => {
    const state = createPlayerState()
    // Place at the clamp, flying outward, straight through the next step.
    state.x = CONFIG.maxOffset
    state.vx = CONFIG.dodgeImpulse

    stepPlayer(state, CONFIG.fixedStep, CONFIG)

    // The prototype rescales position at the clamp and leaves velocity alone:
    // the ring acts as a wall, and nothing adds an artificial boost inward.
    expect(state.x).toBeLessThanOrEqual(CONFIG.maxOffset + 1e-9)
    expect(state.vx).toBeLessThanOrEqual(CONFIG.dodgeImpulse)
  })
})

describe('custom configs reach the physics', () => {
  it('lets tests retune friction, spring and the clamp', () => {
    const custom: Config = { ...CONFIG, dodgeFriction: 14, centerSpring: 0, maxOffset: 1 }
    const state = createPlayerState()
    applyDodge(state, 'forward', BASIS0, CONFIG)

    stepPlayer(state, custom.fixedStep, custom)

    // Spring off: only friction acts, and the clamp is tighter than default.
    expect(state.vz).toBeCloseTo(-CONFIG.dodgeImpulse * (1 - 14 * custom.fixedStep), 10)
    expect(Math.hypot(state.x, state.z)).toBeLessThanOrEqual(1)
  })
})