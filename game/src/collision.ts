/**
 * Collision checks (GDD §8).
 *
 * One hit is death: a ball within `hitRadius + ballRadius` of the player's
 * core (at `playerCoreHeight`) ends the run. The graze band and refill are
 * the near-miss reward and join at ticket 04.
 */

import type { Ball } from './projectiles'
import type { Config } from './config'

/** Ground-plane player position; the core sits at `playerCoreHeight`. */
export interface PlayerPos {
  x: number
  z: number
}

/** True when the ball is inside the hit radius — death (GDD §8). */
export function isHit(
  ball: Ball,
  player: PlayerPos,
  config: Pick<Config, 'hitRadius' | 'ballRadius' | 'playerCoreHeight'>,
): boolean {
  const dx = ball.x - player.x
  const dy = ball.y - config.playerCoreHeight
  const dz = ball.z - player.z
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
  return distance < config.hitRadius + config.ballRadius
}
