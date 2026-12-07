/**
 * The ball figure — a comet drawn entirely in code (ported from the
 * prototype's `buildBallMesh`): an orange core, a hot glow sprite, and a
 * tapered streak trailing one flight-second behind it, all in one group.
 *
 * The glow texture is injected (canvas-generated, `figures/textures.ts`).
 * Position and orientation are frozen at spawn — balls fly straight, so
 * the frame loop only ever moves `group.position` along the sim velocity.
 */

import {
  AdditiveBlending,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
} from 'three'
import type { Texture } from 'three'
import type { Config } from '../config'

// Shared static materials — identical values to the prototype's MAT.ball / MAT.streak.
const BALL_MAT = new MeshBasicMaterial({ color: 0xff8844 })
const STREAK_MAT = new MeshBasicMaterial({
  color: 0xff6622,
  transparent: true,
  opacity: 0.34,
  blending: AdditiveBlending,
  depthWrite: false,
})

/**
 * Build one ball. `dir` is the unit flight direction and `speed` its
 * magnitude (world units per second) — together they size the streak:
 * `max(0.6, speed × trailLength)` (GDD §8 glowing trails).
 */
export function makeBall(
  dir: { x: number; y: number; z: number },
  speed: number,
  glow: Texture,
  config: Pick<Config, 'ballRadius' | 'trailLength'>,
): Group {
  const r = config.ballRadius
  const group = new Group()

  const ball = new Mesh(new SphereGeometry(r, 16, 12), BALL_MAT)
  const glowSprite = new Sprite(
    new SpriteMaterial({
      map: glow,
      color: 0xff9955,
      transparent: true,
      opacity: 0.55,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  )
  glowSprite.scale.set(r * 7, r * 7, 1)
  group.add(ball, glowSprite)

  // Comet streak behind the ball, one draw call.
  const len = Math.max(0.6, speed * config.trailLength)
  const streak = new Mesh(new CylinderGeometry(r * 0.9, 0.02, 1, 6, 1, true), STREAK_MAT)
  streak.scale.y = len
  const back = new Vector3(dir.x, dir.y, dir.z).negate()
  streak.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), back)
  streak.position.copy(back).multiplyScalar(len / 2 + r * 0.4)
  group.add(streak)

  return group
}
