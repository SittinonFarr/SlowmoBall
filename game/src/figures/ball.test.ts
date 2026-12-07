import { describe, expect, it } from 'vitest'
import { Group, Mesh, SphereGeometry, Sprite, Texture, Vector3 } from 'three'
import type { CylinderGeometry, MeshBasicMaterial } from 'three'
import { CONFIG } from '../config'
import { makeBall } from './ball'

describe('makeBall — the comet (prototype buildBallMesh)', () => {
  it('builds a sphere at the configured radius with the orange ball material', () => {
    const ball = makeBall({ x: 0, y: 0, z: -1 }, 9, new Texture(), CONFIG)
    expect(ball).toBeInstanceOf(Group)

    const core = ball.children[0] as Mesh
    expect(core.geometry).toBeInstanceOf(SphereGeometry)
    expect((core.geometry as SphereGeometry).parameters.radius).toBeCloseTo(CONFIG.ballRadius, 10)
    expect((core.material as MeshBasicMaterial).color.getHexString()).toBe('ff8844')
  })

  it('wraps the core in a glow sprite scaled to the ball', () => {
    const ball = makeBall({ x: 0, y: 0, z: -1 }, 9, new Texture(), CONFIG)
    const glow = ball.children.find((child) => child instanceof Sprite) as Sprite
    expect(glow).toBeDefined()
    expect(glow.material.color.getHexString()).toBe('ff9955')
    expect(glow.material.opacity).toBeCloseTo(0.55, 10)
    expect(glow.scale.x).toBeCloseTo(CONFIG.ballRadius * 7, 10)
    expect(glow.scale.y).toBeCloseTo(CONFIG.ballRadius * 7, 10)
  })

  it('trails a streak one flight-second long, pointed back along the path', () => {
    const speed = CONFIG.baseBallSpeed
    const ball = makeBall({ x: 0, y: 0, z: -1 }, speed, new Texture(), CONFIG)
    const streak = ball.children[ball.children.length - 1] as Mesh
    const geometry = streak.geometry as CylinderGeometry

    // Tapered cone: fat at the ball, a whisper at the tail.
    expect(geometry.parameters.radiusTop).toBeCloseTo(CONFIG.ballRadius * 0.9, 10)
    expect(geometry.parameters.radiusBottom).toBeCloseTo(0.02, 10)

    // Length in seconds of flight behind it.
    expect(streak.scale.y).toBeCloseTo(speed * CONFIG.trailLength, 10)

    // Flying toward −Z means the tail points back along +Z.
    const tail = new Vector3(0, 1, 0).applyQuaternion(streak.quaternion)
    expect(tail.z).toBeCloseTo(1, 6)
    expect(tail.x).toBeCloseTo(0, 6)
    expect(tail.y).toBeCloseTo(0, 6)

    // Centred so the streak hangs behind the ball, not through it.
    const len = speed * CONFIG.trailLength
    const expected = len / 2 + CONFIG.ballRadius * 0.4
    expect(streak.position.z).toBeCloseTo(expected, 8)
    expect(streak.position.x).toBeCloseTo(0, 8)
  })

  it('floors the streak at 0.6 so slow balls still read', () => {
    const ball = makeBall({ x: 1, y: 0, z: 0 }, 0.5, new Texture(), CONFIG)
    const streak = ball.children[ball.children.length - 1] as Mesh
    expect(streak.scale.y).toBeCloseTo(0.6, 10)
  })

  it('points the streak back along any flight direction', () => {
    const ball = makeBall({ x: 1, y: 0, z: 0 }, 9, new Texture(), CONFIG)
    const streak = ball.children[ball.children.length - 1] as Mesh
    const tail = new Vector3(0, 1, 0).applyQuaternion(streak.quaternion)
    expect(tail.x).toBeCloseTo(-1, 6)
    expect(tail.z).toBeCloseTo(0, 6)
  })
})
