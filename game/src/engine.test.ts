import { describe, expect, it } from 'vitest'
import type { Config } from './config'
import { CONFIG } from './config'
import { advance, createClock, easeTimeScale } from './engine'

describe('advance — fixed-step accumulator (GDD §23)', () => {
  it('runs whole fixed steps and keeps the remainder for the next frame', () => {
    const clock = createClock()
    const dts: number[] = []

    advance(clock, 0.04, 1, CONFIG, (dt) => dts.push(dt)) // 2 steps, 0.0067 s left over
    advance(clock, 0.04, 1, CONFIG, (dt) => dts.push(dt)) // 2 more, 0.0133 s left over
    advance(clock, 0.04, 1, CONFIG, (dt) => dts.push(dt)) // carry makes it 3 this time

    // 0.12 s of wall time = 7.2 fixed steps → exactly 7 ran; nothing was lost.
    expect(dts).toHaveLength(7)
    for (const dt of dts) expect(dt).toBeCloseTo(CONFIG.fixedStep, 12)
    expect(clock.accumulator).toBeGreaterThanOrEqual(0)
    expect(clock.accumulator).toBeLessThan(CONFIG.fixedStep)
  })

  it('multiplies wall time by timeScale, so slow-mo slows the whole simulation uniformly', () => {
    // 0.08 s of wall time at full speed: 4 steps.
    const full = createClock()
    let fullSteps = 0
    advance(full, 0.08, 1, CONFIG, () => fullSteps++)
    expect(fullSteps).toBe(4)

    // The same frame at quarter speed: 0.02 s of sim → 1 step.
    const slow = createClock()
    let slowSteps = 0
    advance(slow, 0.08, 0.25, CONFIG, () => slowSteps++)
    expect(slowSteps).toBe(1)
  })

  it('runs nothing at timeScale 0', () => {
    const clock = createClock()
    let steps = 0
    advance(clock, 5, 0, CONFIG, () => steps++)
    expect(steps).toBe(0)
    expect(clock.accumulator).toBe(0)
  })

  it('caps a huge wall delta instead of spiralling', () => {
    const clock = createClock()
    let steps = 0
    advance(clock, 5, 1, CONFIG, () => steps++) // 5 s frame → capped to 0.1 s
    expect(steps).toBe(6) // 0.1 s at 1/60
  })

  it('never steps more than maxStepsPerFrame per call', () => {
    const custom: Config = {
      ...CONFIG,
      fixedStep: 1 / 100_000,
      frameDtCap: 0.1,
      maxStepsPerFrame: 240,
    }
    const clock = createClock()
    let steps = 0
    advance(clock, 0.1, 1, custom, () => steps++) // 0.1 / 1e-5 = 10 000 → guard
    expect(steps).toBe(240)
    expect(clock.accumulator).toBeCloseTo(0.1 - 240 * custom.fixedStep, 8)
  })
})

describe('easeTimeScale — real-time easing (GDD §6, §23)', () => {
  it('moves toward the target without overshooting it', () => {
    // One frame from full speed toward the death scale:
    // 1 + (0.12 − 1) × min(1, 8/60) = 0.882666…
    const eased = easeTimeScale(1, CONFIG.deathTimeScale, 1 / 60, CONFIG)
    expect(eased).toBeCloseTo(0.8826667, 6)
    expect(eased).toBeGreaterThan(CONFIG.deathTimeScale)
    expect(eased).toBeLessThan(1)
  })

  it('converges on the target over about a second of real time', () => {
    let scale = 1
    for (let i = 0; i < 60; i++) scale = easeTimeScale(scale, CONFIG.deathTimeScale, 1 / 60, CONFIG)
    expect(scale).toBeGreaterThan(CONFIG.deathTimeScale)
    expect(scale).toBeLessThan(CONFIG.deathTimeScale + 0.01)
  })

  it('snaps exactly when a whole interval has elapsed (lerp factor clamped at 1)', () => {
    expect(easeTimeScale(1, CONFIG.deathTimeScale, 0.5, CONFIG)).toBe(CONFIG.deathTimeScale)
  })

  it('eases back up as well as down', () => {
    let scale = CONFIG.deathTimeScale
    for (let i = 0; i < 60; i++) scale = easeTimeScale(scale, 1, 1 / 60, CONFIG)
    expect(scale).toBeGreaterThan(0.99)
    expect(scale).toBeLessThanOrEqual(1)
  })
})