import { describe, expect, it } from 'vitest'
import type { Config } from './config'
import { CONFIG } from './config'
import { createBall } from './projectiles'
import { isHit } from './collision'

// GDD §8: hit radius = hitRadius + ballRadius = 0.8 + 0.45 = 1.25 units → death.
const HIT_R = CONFIG.hitRadius + CONFIG.ballRadius

function ballAt(x: number, y: number, z: number): Ball {
  return createBall(x, y, z, 0, 0, 0)
}

type Ball = ReturnType<typeof createBall>

describe('isHit — one hit is death (GDD §8, ticket 03)', () => {
  it('hits when the ball is inside hitRadius + ballRadius of the player core', () => {
    const player = { x: 0, z: 0 }
    // Dead-centre: the ball sits on the player core.
    expect(isHit(ballAt(0, CONFIG.playerCoreHeight, 0), player, CONFIG)).toBe(true)

    // Just inside the boundary on every axis: pure-X, pure-Y (height band), pure-Z, and diagonal.
    expect(isHit(ballAt(HIT_R * 0.9, CONFIG.playerCoreHeight, 0), player, CONFIG)).toBe(true)
    expect(isHit(ballAt(0, CONFIG.playerCoreHeight + HIT_R * 0.9, 0), player, CONFIG)).toBe(true)
    expect(isHit(ballAt(0, CONFIG.playerCoreHeight, HIT_R * 0.9), player, CONFIG)).toBe(true)
    const diag = (HIT_R * 0.6) / Math.sqrt(3)
    expect(isHit(ballAt(diag, CONFIG.playerCoreHeight + diag, diag), player, CONFIG)).toBe(true)
  })

  it('does not hit just outside the boundary — grazes are ticket 04, misses fly on', () => {
    const player = { x: 0, z: 0 }
    expect(isHit(ballAt(HIT_R * 1.001, CONFIG.playerCoreHeight, 0), player, CONFIG)).toBe(false)
    expect(isHit(ballAt(0, CONFIG.playerCoreHeight + HIT_R * 1.001, 0), player, CONFIG)).toBe(false)
    expect(isHit(ballAt(-HIT_R * 1.001, CONFIG.playerCoreHeight, 0), player, CONFIG)).toBe(false)
  })

  it('measures against the player wherever they dodged to, at core height', () => {
    const player = { x: 2, z: -1 }
    expect(isHit(ballAt(2, CONFIG.playerCoreHeight, -1), player, CONFIG)).toBe(true)
    expect(isHit(ballAt(2 + HIT_R * 0.99, CONFIG.playerCoreHeight, -1), player, CONFIG)).toBe(true)
    expect(isHit(ballAt(2, CONFIG.playerCoreHeight, -1 - HIT_R * 0.99), player, CONFIG)).toBe(true)
    expect(isHit(ballAt(0, CONFIG.playerCoreHeight, 0), player, CONFIG)).toBe(false)
  })

  it('scales with the config — a bigger ball or hit radius widens death', () => {
    const bigger: Config = { ...CONFIG, hitRadius: 1.6 }
    const player = { x: 0, z: 0 }
    const edge = 1.7 // between 1.25 (stock) and 2.05 (bigger)
    expect(isHit(ballAt(edge, CONFIG.playerCoreHeight, 0), player, CONFIG)).toBe(false)
    expect(isHit(ballAt(edge, CONFIG.playerCoreHeight, 0), player, bigger)).toBe(true)
  })
})
