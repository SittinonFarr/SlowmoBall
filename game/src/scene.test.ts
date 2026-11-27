import { describe, expect, it } from 'vitest'
import { BoxGeometry, Color, Light, Mesh, Scene } from 'three'
import { makeBlankScene } from './scene'

describe('makeBlankScene', () => {
  it('returns a scene with a dark background', () => {
    const scene = makeBlankScene()
    expect(scene).toBeInstanceOf(Scene)
    expect(scene.background).toBeInstanceOf(Color)
    expect((scene.background as Color).getHexString()).toBe('05070d')
  })

  it('holds exactly one lit test object', () => {
    const scene = makeBlankScene()
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh)
    expect(meshes).toHaveLength(1)
    expect(meshes[0]?.geometry).toBeInstanceOf(BoxGeometry)
  })

  it('lights the object', () => {
    const scene = makeBlankScene()
    const lights = scene.children.filter((child) => child instanceof Light)
    expect(lights.length).toBeGreaterThan(0)
  })
})