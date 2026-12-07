import { describe, expect, it } from 'vitest'
import { Color, Group, Mesh, MeshBasicMaterial, Sprite, Texture } from 'three'
import { CONFIG } from '../config'
import type { ThrowerSim } from '../throwers'
import { ARM_REST, ARM_THROW, ARM_WIND, makeThrower, syncThrower } from './thrower'

function makeSim(overrides: Partial<ThrowerSim> = {}): ThrowerSim {
  return {
    index: 0,
    angle: 0,
    x: 0,
    z: CONFIG.throwerRingRadius,
    state: 'idle',
    t: 0,
    cooldown: 1,
    phase: 0,
    releaseT: 0,
    charge: 0,
    ...overrides,
  }
}

describe('makeThrower — the ring figure (prototype buildThrower)', () => {
  it('builds the tripod figure with a pivoted arm parked at rest', () => {
    const figure = makeThrower(new Texture())
    expect(figure.group).toBeInstanceOf(Group)
    expect(figure.armPivot).toBeInstanceOf(Group)
    expect(figure.armPivot.position.x).toBeCloseTo(0.4, 10)
    expect(figure.armPivot.position.y).toBeCloseTo(1.62, 10)
    expect(figure.armPivot.position.z).toBeCloseTo(0.05, 10)
    expect(figure.armPivot.rotation.x).toBeCloseTo(ARM_REST, 10)
    expect(figure.armPivot.rotation.x).toBeCloseTo(-0.55, 10)

    // The hand rides the pivot — the throw origin (prototype throwBall).
    expect(figure.hand).toBeInstanceOf(Mesh)
    expect(figure.armPivot.children).toContain(figure.hand)
  })

  it('starts the telegraph dark: eye and crystal cool, charge glow off', () => {
    const figure = makeThrower(new Texture())
    expect(figure.eyeMat).toBeInstanceOf(MeshBasicMaterial)
    expect(figure.crystalMat).toBeInstanceOf(MeshBasicMaterial)
    expect(figure.eyeMat.color.getHexString()).toBe('9fd8ff')
    expect(figure.crystalMat.color.getHexString()).toBe('2a4f7e')
    expect(figure.chargeGlow).toBeInstanceOf(Sprite)
    expect(figure.chargeGlow.material.opacity).toBe(0)
  })

  it('gives each thrower its own animated materials — rings never share glows', () => {
    const a = makeThrower(new Texture())
    const b = makeThrower(new Texture())
    expect(a.eyeMat).not.toBe(b.eyeMat)
    expect(a.crystalMat).not.toBe(b.crystalMat)
    expect(a.chargeGlow.material).not.toBe(b.chargeGlow.material)
  })
})

describe('syncThrower — idle sway → wind-up → throw → return (GDD §9)', () => {
  it('swings the arm back through the wind-up, eased', () => {
    const figure = makeThrower(new Texture())

    // Halfway through the telegraph: easeOut(0.5) = 0.75 of the swing.
    syncThrower(figure, makeSim({ state: 'windup', t: CONFIG.telegraphTime / 2 }), CONFIG)
    expect(figure.armPivot.rotation.x).toBeCloseTo(-2.05, 6)

    // Fully wound at the end of the telegraph.
    syncThrower(figure, makeSim({ state: 'windup', t: CONFIG.telegraphTime }), CONFIG)
    expect(figure.armPivot.rotation.x).toBeCloseTo(ARM_WIND, 10)
    expect(figure.armPivot.rotation.x).toBeCloseTo(-2.55, 10)
  })

  it('whips forward into the throw, then eases home during the release', () => {
    const figure = makeThrower(new Texture())

    // The instant after the throw: arm snapped to the throw pose.
    syncThrower(
      figure,
      makeSim({ state: 'idle', releaseT: CONFIG.releaseTime }),
      CONFIG,
    )
    expect(figure.armPivot.rotation.x).toBeCloseTo(ARM_THROW, 10)
    expect(figure.armPivot.rotation.x).toBeCloseTo(1.05, 10)

    // Halfway home: easeOut(0.5) = 0.75 back toward rest.
    syncThrower(
      figure,
      makeSim({ state: 'idle', releaseT: CONFIG.releaseTime / 2 }),
      CONFIG,
    )
    expect(figure.armPivot.rotation.x).toBeCloseTo(-0.15, 6)
  })

  it('idle throwers micro-sway around the rest pose', () => {
    const figure = makeThrower(new Texture())
    for (const phase of [0, 1.7, 4.2, 9.9]) {
      syncThrower(figure, makeSim({ phase }), CONFIG)
      expect(Math.abs(figure.armPivot.rotation.x - ARM_REST)).toBeLessThanOrEqual(0.06 + 1e-9)
    }
  })

  it('paints the telegraph: colours and glow follow the smoothed charge', () => {
    const figure = makeThrower(new Texture())

    syncThrower(figure, makeSim({ charge: 1 }), CONFIG)
    expect(figure.eyeMat.color.getHexString()).toBe('ffd9a8')
    expect(figure.crystalMat.color.getHexString()).toBe('9fe0ff')
    expect(figure.chargeGlow.material.opacity).toBeCloseTo(0.75, 10)

    syncThrower(figure, makeSim({ charge: 0 }), CONFIG)
    expect(figure.eyeMat.color.getHexString()).toBe('9fd8ff')
    expect(figure.crystalMat.color.getHexString()).toBe('2a4f7e')
    expect(figure.chargeGlow.material.opacity).toBe(0)

    // Halfway: exactly the prototype formula — cool copied, then lerped by charge.
    syncThrower(figure, makeSim({ charge: 0.5 }), CONFIG)
    expect(figure.eyeMat.color).toEqual(new Color(0x9fd8ff).lerp(new Color(0xffd9a8), 0.5))
    expect(figure.crystalMat.color).toEqual(new Color(0x2a4f7e).lerp(new Color(0x9fe0ff), 0.5))
    expect(figure.chargeGlow.material.opacity).toBeCloseTo(0.375, 10)
  })
})
