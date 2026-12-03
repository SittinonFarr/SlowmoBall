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
})
