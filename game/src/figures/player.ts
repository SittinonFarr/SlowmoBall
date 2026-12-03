/**
 * The player figure — a small athlete drawn entirely in code
 * (ported from the prototype's `buildPlayer()`).
 *
 * The ground-glow sprite from the prototype needs a canvas-generated texture
 * (a DOM dependency), so it lands with the art pass (ticket 08); the lights
 * that make this figure read lit are part of the scene composition
 * (`src/scene.ts`).
 */

import { BoxGeometry, CapsuleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry } from 'three'

const BODY_CYAN = new MeshStandardMaterial({
  color: 0x14364a,
  emissive: 0x1fc4ef,
  emissiveIntensity: 0.35,
  roughness: 0.55,
  metalness: 0.15,
})
const BODY_DEEP = new MeshStandardMaterial({
  color: 0x0e1626,
  emissive: 0x123c6e,
  emissiveIntensity: 0.4,
  roughness: 0.6,
  metalness: 0.2,
})
const BRIGHT_CYAN = new MeshBasicMaterial({ color: 0x8ef0ff })

function capsule(radius: number, length: number, material: MeshStandardMaterial): Mesh {
  return new Mesh(new CapsuleGeometry(radius, length, 4, 10), material)
}

export function makePlayer(): Group {
  const player = new Group()

  // Legs.
  const legLeft = capsule(0.09, 0.5, BODY_DEEP)
  legLeft.position.set(-0.15, 0.36, 0)
  const legRight = capsule(0.09, 0.5, BODY_DEEP)
  legRight.position.set(0.15, 0.36, 0)

  // Torso: wide shoulders, slim waist — reads as a small athlete.
  const torso = capsule(0.22, 0.55, BODY_CYAN)
  torso.position.y = 1.05
  torso.scale.z = 0.72
  const shoulders = new Mesh(new BoxGeometry(0.62, 0.13, 0.28), BODY_CYAN)
  shoulders.position.y = 1.32

  // Head with a bright visor.
  const head = new Mesh(new SphereGeometry(0.16, 16, 12), BODY_DEEP)
  head.position.y = 1.62
  const visor = new Mesh(new BoxGeometry(0.2, 0.06, 0.1), BRIGHT_CYAN)
  visor.position.set(0, 1.63, 0.12)

  // Arms.
  const armLeft = capsule(0.07, 0.45, BODY_CYAN)
  armLeft.position.set(-0.36, 1.12, 0)
  const armRight = capsule(0.07, 0.45, BODY_CYAN)
  armRight.position.set(0.36, 1.12, 0)

  // Chest core.
  const core = new Mesh(new BoxGeometry(0.13, 0.13, 0.07), BRIGHT_CYAN)
  core.position.set(0, 1.18, 0.17)

  player.add(legLeft, legRight, torso, shoulders, head, visor, armLeft, armRight, core)
  return player
}