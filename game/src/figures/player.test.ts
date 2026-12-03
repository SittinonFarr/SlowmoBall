import { describe, expect, it } from 'vitest'
import { Box3, Group, Mesh, MeshStandardMaterial } from 'three'
import { makePlayer } from './player'

describe('makePlayer — the stand-in figure (ticket 02)', () => {
  it('returns a group at the arena centre', () => {
    const player = makePlayer()
    expect(player).toBeInstanceOf(Group)
    expect(player.position.x).toBe(0)
    expect(player.position.z).toBe(0)
  })

  it('draws a small athlete in code — limbs, torso, head, visor — not a plain ball', () => {
    const player = makePlayer()
    const meshes = player.children.filter((child): child is Mesh => child instanceof Mesh)
    expect(meshes.length).toBeGreaterThanOrEqual(8) // legs, torso, shoulders, head, visor, arms, core

    const box = new Box3().setFromObject(player)
    const height = box.max.y - box.min.y
    expect(height).toBeGreaterThan(1.5) // roughly human scale in scene units
    expect(height).toBeLessThan(2.2)
  })

  it('carries its own glow so it reads lit against the dark stage', () => {
    const player = makePlayer()
    const meshes = player.children.filter((child): child is Mesh => child instanceof Mesh)
    const emissive = meshes.some((mesh) => {
      const material = mesh.material
      return material instanceof MeshStandardMaterial && material.emissive.getHex() !== 0x000000
    })
    expect(emissive).toBe(true)
  })
})