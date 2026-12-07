/**
 * Balls in flight (GDD §9): straight trajectories and culling.
 *
 * A faithful split of the prototype's `ballLogic` — integrate, then cull.
 * Hit and graze checks live in `collision.ts` (graze joins at ticket 04), so
 * this module stays pure position math with no player knowledge.
 */

import type { Config } from './config'

export interface Ball {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
}

export function createBall(x: number, y: number, z: number, vx: number, vy: number, vz: number): Ball {
  return { x, y, z, vx, vy, vz }
}

/**
 * One fixed step: move every ball by `velocity × dt`, then remove balls that
 * have left the arena cull radius or the vertical flight band (prototype
 * culls at `arenaRadius + 9`, `y < −4`, `y > 30`). Mutates the array in place.
 */
export function stepBalls(
  balls: Ball[],
  dt: number,
  config: Pick<Config, 'arenaRadius' | 'ballCullMargin' | 'ballCullYMin' | 'ballCullYMax'>,
): void {
  const cullR = config.arenaRadius + config.ballCullMargin

  for (let i = balls.length - 1; i >= 0; i--) {
    const ball = balls[i]!
    ball.x += ball.vx * dt
    ball.y += ball.vy * dt
    ball.z += ball.vz * dt

    const outsideRing = ball.x * ball.x + ball.z * ball.z > cullR * cullR
    const outsideBand = ball.y < config.ballCullYMin || ball.y > config.ballCullYMax
    if (outsideRing || outsideBand) {
      balls.splice(i, 1)
    }
  }
}
