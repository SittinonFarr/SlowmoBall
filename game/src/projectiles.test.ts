import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import { createBall, stepBalls } from './projectiles'

describe('createBall (ticket 03)', () => {
  it('starts a ball at the given position with the given velocity', () => {
    const ball = createBall(1, 2, 3, 4, 5, 6)
    expect(ball).toEqual({ x: 1, y: 2, z: 3, vx: 4, vy: 5, vz: 6 })
  })
})

describe('stepBalls — flight and culling (prototype ballLogic, ticket 03)', () => {
  it('integrates every ball by velocity × dt each step', () => {
    const balls = [
      createBall(0, 1, 0, 9, 0, 0),
      createBall(0, 1, 0, 0, -3, 6),
    ]
    stepBalls(balls, 0.5, CONFIG)
    expect(balls[0]).toMatchObject({ x: 4.5, y: 1, z: 0 })
    expect(balls[1]).toMatchObject({ x: 0, y: -0.5, z: 3 })
  })

  it('accumulates over repeated steps', () => {
    const balls = [createBall(0, 1, 0, 9, 0, 0)]
    const dt = CONFIG.fixedStep
    for (let i = 0; i < 120; i++) stepBalls(balls, dt, CONFIG)
    expect(balls[0]!.x).toBeCloseTo(9 * dt * 120, 10)
  })

  it('culls balls beyond the arena cull radius', () => {
    const cullR = CONFIG.arenaRadius + CONFIG.ballCullMargin
    const balls = [
      createBall(cullR * 1.01, 1, 0, 1, 0, 0), // just outside → gone
      createBall(-cullR * 1.01, 1, 0, 1, 0, 0), // outside on the other side → gone
      createBall(cullR * 0.99, 1, 0, 1, 0, 0), // just inside → stays
    ]
    stepBalls(balls, CONFIG.fixedStep, CONFIG)
    expect(balls).toHaveLength(1)
    expect(balls[0]!.x).toBeGreaterThan(cullR * 0.99 - 1e-9)
  })

  it('culls balls outside the vertical band', () => {
    const balls = [
      createBall(0, CONFIG.ballCullYMin - 0.5, 0, 0, -1, 0), // below the floor band → gone
      createBall(0, CONFIG.ballCullYMax + 0.5, 0, 0, 1, 0), // above the ceiling band → gone
      createBall(0, 1, 0, 0, 0, 0), // in flight → stays
    ]
    stepBalls(balls, CONFIG.fixedStep, CONFIG)
    expect(balls).toHaveLength(1)
  })
})
