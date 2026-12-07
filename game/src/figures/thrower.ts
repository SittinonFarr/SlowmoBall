/**
 * The thrower figure — a hooded tripod drawn entirely in code
 * (ported from the prototype's `buildThrower`).
 *
 * `makeThrower` builds the static figure; `syncThrower` is the render-side
 * animation half of the prototype's `updateThrowers`: the arm idle-sways,
 * swings back through the wind-up telegraph, whips forward on the throw,
 * and eases home — while the eye, chest crystal, and charge glow warm with
 * the thrower's telegraph charge. The sim (`src/throwers.ts`) owns the
 * state machine; this module only ever reads it.
 */

import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
} from 'three'
import { Color } from 'three'
import type { Texture } from 'three'
import type { Config } from '../config'
import type { ThrowerSim } from '../throwers'

// Arm poses (prototype constants).
export const ARM_REST = -0.55
export const ARM_WIND = -2.55
export const ARM_THROW = 1.05

// Telegraph palette: cool at rest, hot at full charge (prototype).
const EYE_COOL = new Color(0x9fd8ff)
const EYE_HOT = new Color(0xffd9a8)
const CRY_COOL = new Color(0x2a4f7e)
const CRY_HOT = new Color(0x9fe0ff)

// Idle micro-sway (prototype constants).
const ARM_SWAY = 0.06
const SWAY_RATE = 1.1

// Shared body materials — identical values to the prototype's MAT (they never animate).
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

function capsule(radius: number, length: number, material: MeshStandardMaterial): Mesh {
  return new Mesh(new CapsuleGeometry(radius, length, 4, 10), material)
}

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k
}

function easeOut(k: number): number {
  return 1 - (1 - k) * (1 - k)
}

/** The animatable parts the frame loop needs; `group` is the scene-side root. */
export interface ThrowerFigure {
  group: Group
  armPivot: Group
  /** The throw origin — where balls leave (prototype `throwBall` reads this). */
  hand: Mesh
  eyeMat: MeshBasicMaterial
  crystalMat: MeshBasicMaterial
  chargeGlow: Sprite
}

/**
 * Build one thrower. The glow texture is injected because it is a
 * canvas-generated DOM artefact (`figures/textures.ts`); the eye, crystal,
 * and charge-glow materials are per-instance — each thrower telegraphs
 * on its own clock.
 */
export function makeThrower(glow: Texture): ThrowerFigure {
  const group = new Group()

  // Tripod legs.
  for (let k = 0; k < 3; k++) {
    const leg = capsule(0.08, 0.95, BODY_DEEP)
    const a = (k / 3) * Math.PI * 2
    leg.position.set(Math.sin(a) * 0.34, 0.52, Math.cos(a) * 0.34)
    leg.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5)
    group.add(leg)
  }

  // Hub, torso leaning back, hooded head.
  const hub = new Mesh(new CylinderGeometry(0.26, 0.3, 0.22, 10), BODY_DEEP)
  hub.position.y = 0.98
  const torso = capsule(0.26, 0.62, BODY_CYAN)
  torso.position.y = 1.42
  torso.rotation.x = -0.14
  torso.scale.z = 0.8
  const hood = new Mesh(new SphereGeometry(0.23, 14, 10), BODY_DEEP)
  hood.position.y = 1.92
  hood.scale.y = 0.82

  // Icy visor slit and the charge crystal on the chest.
  const eyeMat = new MeshBasicMaterial({ color: 0x9fd8ff })
  const eye = new Mesh(new BoxGeometry(0.28, 0.055, 0.1), eyeMat)
  eye.position.set(0, 1.95, 0.17)
  const crystalMat = new MeshBasicMaterial({ color: 0x2a4f7e })
  const crystal = new Mesh(new OctahedronGeometry(0.11), crystalMat)
  crystal.position.set(0, 1.5, 0.2)
  const chargeGlow = new Sprite(
    new SpriteMaterial({
      map: glow,
      color: 0x3f8fd9,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  )
  chargeGlow.position.set(0, 1.55, 0.3)
  chargeGlow.scale.set(1.4, 1.4, 1)

  // Throwing arm on a pivot.
  const armPivot = new Group()
  armPivot.position.set(0.4, 1.62, 0.05)
  const arm = capsule(0.09, 0.8, BODY_CYAN)
  arm.position.y = 0.45
  const hand = new Mesh(new SphereGeometry(0.12, 10, 8), BODY_DEEP)
  hand.position.y = 0.92
  armPivot.add(arm, hand)
  armPivot.rotation.x = ARM_REST
  group.add(hub, torso, hood, eye, crystal, chargeGlow, armPivot)

  // Base ring glow.
  const bg = new Sprite(
    new SpriteMaterial({
      map: glow,
      color: 0x17457e,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  )
  bg.position.y = 0.05
  bg.scale.set(2.2, 2.2, 1)
  group.add(bg)

  return { group, armPivot, hand, eyeMat, crystalMat, chargeGlow }
}

/**
 * Render-side sync: read the sim and pose the figure. Called once per
 * frame — never from inside the fixed step (prototype updateThrowers,
 * visual half).
 */
export function syncThrower(
  figure: ThrowerFigure,
  sim: ThrowerSim,
  config: Pick<Config, 'telegraphTime' | 'releaseTime'>,
): void {
  if (sim.state === 'windup') {
    // Wind the arm back, eased.
    const w = Math.min(1, sim.t / config.telegraphTime)
    figure.armPivot.rotation.x = lerp(ARM_REST, ARM_WIND, easeOut(w))
  } else if (sim.releaseT > 0) {
    // Whip home after the throw, eased.
    const k = 1 - Math.max(0, sim.releaseT) / config.releaseTime
    figure.armPivot.rotation.x = lerp(ARM_THROW, ARM_REST, easeOut(k))
  } else {
    // Idle micro-sway, phased per thrower so the ring never moves as one.
    figure.armPivot.rotation.x = ARM_REST + Math.sin(sim.phase * SWAY_RATE + sim.index) * ARM_SWAY
  }

  figure.eyeMat.color.copy(EYE_COOL).lerp(EYE_HOT, sim.charge)
  figure.crystalMat.color.copy(CRY_COOL).lerp(CRY_HOT, sim.charge)
  figure.chargeGlow.material.opacity = sim.charge * 0.75
}
