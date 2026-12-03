import { describe, expect, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import type { Config } from './config'
import { CONFIG } from './config'
import { applyMouseLook, createCameraState, dodgeBasis, placeCamera } from './camera'

describe('createCameraState', () => {
  it('starts at the prototype opening framing (yaw 0.85π, pitch 0.45)', () => {
    const state = createCameraState()
    expect(state.yaw).toBeCloseTo(Math.PI * 0.85, 12)
    expect(state.pitch).toBe(0.45)
  })
})

describe('applyMouseLook — pointer-lock look (GDD §5)', () => {
  it('turns yaw against horizontal mouse motion and pitches with vertical motion', () => {
    const state = createCameraState()
    const yawBefore = state.yaw
    const pitchBefore = state.pitch

    applyMouseLook(state, 100, 50, CONFIG)

    expect(state.yaw).toBeCloseTo(yawBefore - 100 * CONFIG.mouseSensitivity, 12)
    expect(state.pitch).toBeCloseTo(pitchBefore + 50 * CONFIG.mouseSensitivity, 12)
  })

  it('clamps pitch to [0.12, 0.9] rad in both directions', () => {
    const state = createCameraState()

    applyMouseLook(state, 0, 10_000, CONFIG)
    expect(state.pitch).toBe(CONFIG.cameraPitchMax)

    applyMouseLook(state, 0, -10_000, CONFIG)
    expect(state.pitch).toBe(CONFIG.cameraPitchMin)
  })
})

describe('dodgeBasis — camera-relative ground basis', () => {
  it('looks down -Z with right at +X when yaw = 0 (the BASIS0 contract)', () => {
    const basis = dodgeBasis(0)
    expect(basis.fx).toBeCloseTo(0, 12)
    expect(basis.fz).toBeCloseTo(-1, 12)
    expect(basis.rx).toBeCloseTo(1, 12)
    expect(basis.rz).toBeCloseTo(0, 12)
  })

  it('keeps forward and right unit-length and perpendicular for any yaw', () => {
    for (const yaw of [0, Math.PI / 4, Math.PI * 0.85, Math.PI, 5.7]) {
      const basis = dodgeBasis(yaw)
      const forward = new Vector3(basis.fx, 0, basis.fz)
      const right = new Vector3(basis.rx, 0, basis.rz)
      expect(forward.length()).toBeCloseTo(1, 12)
      expect(right.length()).toBeCloseTo(1, 12)
      expect(forward.dot(right)).toBeCloseTo(0, 12)
    }
  })
})

describe('placeCamera — third-person orbit (GDD §5)', () => {
  it('sits the prototype orbit away from the player and looks at their chest', () => {
    const state = createCameraState()
    state.yaw = 0
    state.pitch = 0.45
    const player = { x: 2, z: -1 }

    const camera = new PerspectiveCamera(72, 16 / 9, 0.1, 300)
    placeCamera(camera, state, player, CONFIG)

    const horiz = Math.max(0.5, Math.cos(state.pitch) * CONFIG.cameraDistance)
    expect(camera.position.x).toBeCloseTo(player.x + Math.sin(0) * horiz, 10)
    expect(camera.position.z).toBeCloseTo(player.z + Math.cos(0) * horiz, 10)
    expect(camera.position.y).toBeCloseTo(
      1.2 + Math.sin(state.pitch) * CONFIG.cameraDistance + (CONFIG.cameraHeight - 3.4),
      10,
    )

    const forward = camera.getWorldDirection(new Vector3())
    const target = new Vector3(player.x, 1.2, player.z)
      .sub(camera.position)
      .normalize()
    expect(forward.dot(target)).toBeCloseTo(1, 10)
  })

  it('follows the player when they dodge off centre', () => {
    const state = createCameraState()
    state.yaw = 0
    state.pitch = 0.45

    const atCentre = new PerspectiveCamera(72, 16 / 9, 0.1, 300)
    placeCamera(atCentre, state, { x: 0, z: 0 }, CONFIG)
    const dodged = new PerspectiveCamera(72, 16 / 9, 0.1, 300)
    placeCamera(dodged, state, { x: 3, z: 1 }, CONFIG)

    expect(dodged.position.x - atCentre.position.x).toBeCloseTo(3, 10)
    expect(dodged.position.z - atCentre.position.z).toBeCloseTo(1, 10)
    expect(dodged.position.y).toBeCloseTo(atCentre.position.y, 10)
  })

  it('treats cameraHeight as a trim above the pitch orbit', () => {
    const raised: Config = { ...CONFIG, cameraHeight: CONFIG.cameraHeight + 0.6 }
    const state = createCameraState()
    state.pitch = 0.45

    const camera = new PerspectiveCamera(72, 16 / 9, 0.1, 300)
    placeCamera(camera, state, { x: 0, z: 0 }, raised)
    expect(camera.position.y).toBeCloseTo(1.2 + Math.sin(state.pitch) * raised.cameraDistance + 0.6, 10)
  })
})