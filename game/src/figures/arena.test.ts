import { describe, expect, it } from 'vitest'
import {
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  TorusGeometry,
} from 'three'
import type { Config } from '../config'
import { CONFIG } from '../config'
import { makeArena } from './arena'

function asMesh(child: unknown): Mesh {
  if (!(child instanceof Mesh)) throw new Error(`expected a Mesh, got ${String(child)}`)
  return child
}

describe('makeArena — the dark stage (ticket 02)', () => {
  it('returns a group whose floor is a horizontal disc extending past the radius', () => {
    const arena = makeArena(CONFIG)
    expect(arena).toBeInstanceOf(Group)

    const floor = asMesh(arena.children[0])
    expect(floor.geometry).toBeInstanceOf(CircleGeometry)
    const { radius } = (floor.geometry as CircleGeometry).parameters
    expect(radius).toBeCloseTo(CONFIG.arenaRadius + CONFIG.arenaApron, 10)
    expect(floor.rotation.x).toBeCloseTo(-Math.PI / 2, 10) // laid flat
  })

  it('gives the floor the dark stage material from config', () => {
    const arena = makeArena(CONFIG)
    const floor = asMesh(arena.children[0])
    const material = floor.material
    expect(material).toBeInstanceOf(MeshStandardMaterial)
    expect((material as MeshStandardMaterial).color.getHexString()).toBe('0b0e16')
  })

  it('lays out the guide rings at the configured ratios of the radius', () => {
    const arena = makeArena(CONFIG)
    const rings = arena.children.slice(1, 1 + CONFIG.arenaRingRatios.length).map(asMesh)
    expect(rings).toHaveLength(4)

    for (const [i, ring] of rings.entries()) {
      const ratio = CONFIG.arenaRingRatios[i] as number
      expect(ring.geometry).toBeInstanceOf(TorusGeometry)
      const { radius } = (ring.geometry as TorusGeometry).parameters
      expect(radius).toBeCloseTo(CONFIG.arenaRadius * ratio, 10)
    }

    // The outermost ring is the bright edge, the inner ones quieter guides.
    const colors = rings.map((r) => (r.material as MeshBasicMaterial).color.getHexString())
    expect(colors[0]).toBe('2a5f9e')
    expect(colors[colors.length - 1]).toBe('3f8fd9')
  })

  it('puts the configured number of tick marks around the ring', () => {
    const arena = makeArena(CONFIG)
    const ticks = arena.children.slice(1 + CONFIG.arenaRingRatios.length).map(asMesh)
    expect(ticks).toHaveLength(CONFIG.arenaTickCount)
  })

  it('scales the whole layout with the config', () => {
    const custom: Config = { ...CONFIG, arenaRadius: 8 }
    const arena = makeArena(custom)
    const floor = asMesh(arena.children[0])
    expect((floor.geometry as CircleGeometry).parameters.radius).toBeCloseTo(8 + CONFIG.arenaApron, 10)

    const outerRing = asMesh(arena.children[CONFIG.arenaRingRatios.length])
    expect((outerRing.geometry as TorusGeometry).parameters.radius).toBeCloseTo(8 * 1.0, 10)
  })
})