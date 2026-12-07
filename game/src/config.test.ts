import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'

// Starting numbers only, per GDD §23 (seeded by prototypes/slowmoball/config.js).
describe('CONFIG starting values', () => {
  it('carries the dodge tuning from GDD §23', () => {
    expect(CONFIG.dodgeImpulse).toBe(11)
    expect(CONFIG.dodgeFriction).toBe(6)
    expect(CONFIG.centerSpring).toBe(2.2)
    expect(CONFIG.maxOffset).toBe(3.2)
  })

  it('carries the camera tuning from GDD §5 and §23', () => {
    expect(CONFIG.cameraDistance).toBe(7)
    expect(CONFIG.cameraHeight).toBe(3.4)
    expect(CONFIG.mouseSensitivity).toBe(0.0032)
    expect(CONFIG.cameraPitchMin).toBe(0.12)
    expect(CONFIG.cameraPitchMax).toBe(0.9)
  })

  it('carries the engine and arena values from GDD §23', () => {
    expect(CONFIG.fixedStep).toBeCloseTo(1 / 60, 10)
    expect(CONFIG.arenaRadius).toBe(14)
  })

  it('carries the throwing tuning from GDD §23 (ticket 03)', () => {
    expect(CONFIG.throwerRingRadius).toBe(11)
    expect(CONFIG.baseThrowers).toBe(3)
    expect(CONFIG.baseBallSpeed).toBe(9)
    expect(CONFIG.baseThrowCooldown).toBe(2.6)
    expect(CONFIG.telegraphTime).toBe(0.45)
    expect(CONFIG.aimLead).toBe(0.5)
    expect(CONFIG.aimSpread).toBe(0.35)
  })

  it('carries the ball and hit tuning from GDD §8 and §23 (ticket 03)', () => {
    expect(CONFIG.ballRadius).toBe(0.45)
    expect(CONFIG.hitRadius).toBe(0.8)
    expect(CONFIG.trailLength).toBe(0.5)
    // The player's core height is shared by aim and collision, so it lives here.
    expect(CONFIG.playerCoreHeight).toBe(0.95)
  })

  it('carries the prototype-seeded run constants (ticket 03)', () => {
    expect(CONFIG.deathDelay).toBe(1.0)
    expect(CONFIG.deathTimeScale).toBe(0.12)
    expect(CONFIG.slowmoLerp).toBe(8)
    expect(CONFIG.releaseTime).toBe(0.22)
    expect(CONFIG.ballCullMargin).toBe(9)
    expect(CONFIG.ballCullYMin).toBe(-4)
    expect(CONFIG.ballCullYMax).toBe(30)
    expect(CONFIG.cooldownInitMin).toBe(0.3)
    expect(CONFIG.cooldownJitterMin).toBe(0.75)
    expect(CONFIG.cooldownJitterRange).toBe(0.5)
    expect(CONFIG.chargeSmoothing).toBe(10)
  })
})
