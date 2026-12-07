import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import type { Config } from './config'
import { aimThrow, createThrowerRing, stepThrowers } from './throwers'

const DT = CONFIG.fixedStep
const TELE = CONFIG.telegraphTime // 0.45 s
const COOL = CONFIG.baseThrowCooldown // 2.6 s

/** An rng pinned to one value — deterministic cooldowns, phases, and jitter. */
function fixedRng(value: number): () => number {
  return () => value
}

/** An rng that plays back a fixed sequence, then repeats its last value. */
function seqRng(values: number[]): () => number {
  let i = 0
  return () => (values[Math.min(i++, values.length - 1)] as number)
}

describe('createThrowerRing — placement (GDD §9, ticket 03)', () => {
  it('places baseThrowers throwers evenly around the ring radius', () => {
    const ring = createThrowerRing(CONFIG, fixedRng(0.5))
    expect(ring).toHaveLength(CONFIG.baseThrowers)

    const n = CONFIG.baseThrowers
    for (const [j, t] of ring.entries()) {
      const expectedAngle = (j / n) * Math.PI * 2
      expect(t.angle).toBeCloseTo(expectedAngle, 10)
      expect(t.x).toBeCloseTo(Math.sin(expectedAngle) * CONFIG.throwerRingRadius, 10)
      expect(t.z).toBeCloseTo(Math.cos(expectedAngle) * CONFIG.throwerRingRadius, 10)
      expect(Math.hypot(t.x, t.z)).toBeCloseTo(CONFIG.throwerRingRadius, 10)
      expect(t.index).toBe(j)
    }
  })

  it('every thrower starts idle with a randomized cooldown and sway phase', () => {
    const ring = createThrowerRing(CONFIG, fixedRng(0.5))
    for (const t of ring) {
      expect(t.state).toBe('idle')
      expect(t.t).toBe(0)
      expect(t.releaseT).toBe(0)
      expect(t.charge).toBe(0)
      // Prototype: cooldown = base × (0.3 + rng), phase = rng × 10.
      expect(t.cooldown).toBeCloseTo(COOL * (CONFIG.cooldownInitMin + 0.5), 10)
      expect(t.phase).toBeCloseTo(5, 10)
    }
  })

  it('seeds the initial cooldown within the prototype jitter range', () => {
    const low = createThrowerRing(CONFIG, fixedRng(0))[0]!
    const high = createThrowerRing(CONFIG, fixedRng(1))[0]!
    expect(low!.cooldown).toBeCloseTo(COOL * CONFIG.cooldownInitMin, 10) // 0.3 ×
    expect(high!.cooldown).toBeCloseTo(COOL * (CONFIG.cooldownInitMin + 1), 10) // 1.3 ×
  })
})

describe('stepThrowers — idle → wind-up → throw (GDD §9, ticket 03)', () => {
  it('winds up when the cooldown elapses, and the wind-up does not burn cooldown', () => {
    const ring = createThrowerRing(CONFIG, fixedRng(0.5))
    const thrower = ring[0]!
    thrower.cooldown = 0 // fire the moment we step

    stepThrowers(ring, DT, CONFIG, fixedRng(0.5), () => {})
    expect(thrower.state).toBe('windup')
    expect(thrower.t).toBe(0) // the wind-up timer starts on the next step

    const cooldownAtWindup = thrower.cooldown
    stepThrowers(ring, DT, CONFIG, fixedRng(0.5), () => {})
    expect(thrower.state).toBe('windup')
    expect(thrower.t).toBeCloseTo(DT, 10)
    expect(thrower.cooldown).toBe(cooldownAtWindup) // frozen during wind-up
  })

  it('throws exactly once per wind-up, after telegraphTime of telegraph', () => {
    const ring = createThrowerRing(CONFIG, fixedRng(0.5))
    const thrower = ring[0]!
    thrower.cooldown = 0

    let throws = 0
    const stepped = (steps: number): void => {
      for (let i = 0; i < steps; i++) stepThrowers(ring, DT, CONFIG, fixedRng(0.5), () => { throws++ })
    }

    stepped(1) // → windup
    stepped(Math.floor(TELE / DT) - 2) // nearly the full telegraph…
    expect(throws).toBe(0) // …but not over it yet
    stepped(3) // crosses telegraphTime → the throw fires
    expect(throws).toBe(1)
    expect(thrower.state).toBe('idle')
    expect(thrower.t).toBe(0)
    expect(thrower.releaseT).toBeCloseTo(CONFIG.releaseTime, 10)
    // Prototype: next cooldown = base × (0.75 + rng × 0.5); rng 0.5 → 1.0 ×.
    expect(thrower.cooldown).toBeCloseTo(COOL * (CONFIG.cooldownJitterMin + 0.5 * CONFIG.cooldownJitterRange), 10)
  })

  it('does not throw again until the new cooldown has elapsed', () => {
    const single: Config = { ...CONFIG, baseThrowers: 1 } // isolate one thrower's cadence
    const ring = createThrowerRing(single, fixedRng(0.5))
    const thrower = ring[0]!
    thrower.cooldown = 0

    let throws = 0
    const stepFor = (seconds: number): void => {
      const steps = Math.round(seconds / DT)
      for (let i = 0; i < steps; i++) stepThrowers(ring, DT, single, fixedRng(0.5), () => { throws++ })
    }

    stepFor(TELE + 2 * DT) // wind-up completes → one throw, cooldown resets to 2.6 s
    expect(throws).toBe(1)
    stepFor(2.0) // still inside the 2.6 s cooldown
    expect(throws).toBe(1)
    stepFor(2.6 + TELE + 2 * DT) // cooldown lapses, second wind-up completes
    expect(throws).toBe(2)
  })

  it('ramps the charge across the telegraph, then decays after the throw', () => {
    const ring = createThrowerRing(CONFIG, fixedRng(0.5))
    const thrower = ring[0]!
    thrower.cooldown = 0

    // Step until the throw fires, collecting the smoothed charge each step.
    const charges: number[] = []
    let thrown = false
    for (let steps = 0; !thrown && steps < 200; steps++) {
      stepThrowers(ring, DT, CONFIG, fixedRng(0.5), () => { thrown = true })
      charges.push(thrower.charge)
    }
    expect(thrown).toBe(true)

    // Monotone climb while winding up, from zero to near-full charge at the
    // throw (smoothed at chargeSmoothing, so it trails the raw wind-up ramp).
    for (let i = 1; i < charges.length; i++) {
      expect(charges[i]!).toBeGreaterThanOrEqual(charges[i - 1]!)
    }
    expect(charges[0]).toBe(0)
    const chargeAtThrow = charges[charges.length - 1]!
    expect(chargeAtThrow).toBeGreaterThan(0.7)
    expect(chargeAtThrow).toBeLessThanOrEqual(1)

    for (let i = 0; i < Math.round(0.5 / DT); i++) {
      stepThrowers(ring, DT, CONFIG, fixedRng(0.5), () => {})
    }
    expect(thrower.charge).toBeLessThan(0.02)
  })

  it('runs every thrower independently — all of them throw over time', () => {
    const ring = createThrowerRing(CONFIG, seqRng([0.99, 0.01, 0.5])) // staggered cooldowns
    const thrownBy = new Set<number>()
    for (let i = 0; i < Math.round(12 / DT); i++) {
      stepThrowers(ring, DT, CONFIG, fixedRng(0.5), (t) => { thrownBy.add(t.index) })
    }
    expect(thrownBy).toEqual(new Set([0, 1, 2]))
  })
})

describe('aimThrow — leading throws with spread (GDD §9, ticket 03)', () => {
  const ORIGIN = { x: 0, y: CONFIG.playerCoreHeight, z: CONFIG.throwerRingRadius } // a hand on the ring

  it('aims straight at a stationary player (rng 0.5 → zero jitter)', () => {
    const player = { x: 2, z: -1, vx: 0, vz: 0 }
    const dir = aimThrow(ORIGIN, player, CONFIG, fixedRng(0.5))

    const aimX = 2, aimY = CONFIG.playerCoreHeight, aimZ = -1
    const dx = aimX - ORIGIN.x, dy = aimY - ORIGIN.y, dz = aimZ - ORIGIN.z
    const len = Math.hypot(dx, dy, dz)
    expect(dir.x).toBeCloseTo(dx / len, 6)
    expect(dir.y).toBeCloseTo(dy / len, 6)
    expect(dir.z).toBeCloseTo(dz / len, 6)
  })

  it('leads a moving player by aimLead × flight time', () => {
    const player = { x: 0, z: 0, vx: 1, vz: 0 }
    const dir = aimThrow(ORIGIN, player, CONFIG, fixedRng(0.5))

    // Prototype: flight = |origin→player| / speed; aim = player + vel × aimLead × flight.
    const flight = CONFIG.throwerRingRadius / CONFIG.baseBallSpeed
    const aimX = 0 + 1 * CONFIG.aimLead * flight
    const aimZ = 0
    const dx = aimX - ORIGIN.x, dy = 0, dz = aimZ - ORIGIN.z
    const len = Math.hypot(dx, dy, dz)
    expect(dir.x).toBeCloseTo(dx / len, 6)
    expect(dir.y).toBeCloseTo(dy / len, 6)
    expect(dir.z).toBeCloseTo(dz / len, 6)

    // The lead pulls the aim along the dodge direction — straight-at-it would be (0, 0, -1).
    expect(dir.x).toBeGreaterThan(0)
    expect(dir.z).toBeLessThan(0)
  })

  it('jitters the aim within aimSpread on the ground plane and 0.6× of it in height', () => {
    const player = { x: 0, z: 0, vx: 0, vz: 0 }
    const S = CONFIG.aimSpread

    // Prototype jitter: (rng − 0.5) × 2 × spread on x/z, (rng − 0.5) × spread × 0.6 on y.
    const low = aimThrow(ORIGIN, player, CONFIG, fixedRng(0)) // −spread, −0.3×spread
    const high = aimThrow(ORIGIN, player, CONFIG, fixedRng(1)) // +spread, +0.3×spread

    const expectDir = (jx: number, jy: number, jz: number) => {
      const dx = jx - ORIGIN.x, dy = CONFIG.playerCoreHeight + jy - ORIGIN.y, dz = jz - ORIGIN.z
      const len = Math.hypot(dx, dy, dz)
      return { x: dx / len, y: dy / len, z: dz / len }
    }

    const lowExpected = expectDir(-S, -S * 0.3, -S)
    const highExpected = expectDir(S, S * 0.3, S)
    expect(low.x).toBeCloseTo(lowExpected.x, 6)
    expect(low.y).toBeCloseTo(lowExpected.y, 6)
    expect(low.z).toBeCloseTo(lowExpected.z, 6)
    expect(high.x).toBeCloseTo(highExpected.x, 6)
    expect(high.y).toBeCloseTo(highExpected.y, 6)
    expect(high.z).toBeCloseTo(highExpected.z, 6)
  })

  it('always returns a unit vector', () => {
    const cases = [
      { x: 3, z: -2, vx: 4, vz: -1 },
      { x: -3.2, z: 3.2, vx: -11, vz: 0 },
      { x: 0, z: 0, vx: 0, vz: 0 },
    ]
    for (const player of cases) {
      for (const rng of [fixedRng(0), fixedRng(0.5), seqRng([0.1, 0.9, 0.3])]) {
        const dir = aimThrow(ORIGIN, player, CONFIG, rng)
        expect(Math.hypot(dir.x, dir.y, dir.z)).toBeCloseTo(1, 10)
      }
    }
  })

  it('never degenerates when the hand is at the player core — flight uses a distance floor of 1', () => {
    const origin = { x: 2, y: CONFIG.playerCoreHeight, z: -1 } // exactly on the core
    const player = { x: 2, z: -1, vx: 5, vz: 5 }
    const dir = aimThrow(origin, player, CONFIG, fixedRng(0.5))
    expect(Math.hypot(dir.x, dir.y, dir.z)).toBeCloseTo(1, 10)
    expect(Number.isFinite(dir.x + dir.y + dir.z)).toBe(true)
  })

  it('scales with config — more lead aims further ahead', () => {
    const player = { x: 0, z: 0, vx: 1, vz: 0 }
    const noLead: Config = { ...CONFIG, aimLead: 0 }
    const someLead: Config = { ...CONFIG, aimLead: 0.5 }

    const flat = aimThrow(ORIGIN, player, noLead, fixedRng(0.5))
    const led = aimThrow(ORIGIN, player, someLead, fixedRng(0.5))
    expect(led.x).toBeGreaterThan(flat.x) // lead pushes the aim along the dodge
    expect(flat.x).toBeCloseTo(0, 6)
  })
})
