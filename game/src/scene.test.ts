import { describe, expect, it } from 'vitest'
import { CircleGeometry, Color, FogExp2, Group, Light, Mesh } from 'three'
import type { Config } from './config'
import { CONFIG } from './config'
import { makeScene } from './scene'

describe('makeScene — the dark stage (ticket 02)', () => {
  it('bathes the arena in fog and matches the background to it', () => {
    const { scene } = makeScene(CONFIG)
    expect(scene.fog).toBeInstanceOf(FogExp2)
    const fog = scene.fog as FogExp2
    expect(fog.density).toBe(CONFIG.fogDensity)
    expect(fog.color.getHex()).toBe(CONFIG.fogColor)
    expect((scene.background as Color).getHex()).toBe(CONFIG.fogColor)
  })

  it('sets the arena and the player at the centre of the stage', () => {
    const { scene, arena, player } = makeScene(CONFIG)
    expect(scene.children).toContain(arena)
    expect(scene.children).toContain(player)
    expect(player.position.x).toBe(0)
    expect(player.position.z).toBe(0)
  })

  it('lights the stage — ambient, hemisphere and rim lights plus the player\'s own pool', () => {
    const { scene, player, playerLight } = makeScene(CONFIG)
    const lights = scene.children.filter((child) => child instanceof Light)
    expect(lights.length).toBeGreaterThanOrEqual(3)
    expect(player.children).toContain(playerLight)
    expect(playerLight.position.y).toBeCloseTo(2.4, 10) // floats above the figure
  })

  it('builds the arena from config, so a retuned config resizes the stage', () => {
    const custom: Config = { ...CONFIG, arenaRadius: 8 }
    const { arena } = makeScene(custom)
    expect(arena).toBeInstanceOf(Group)
    const floor = arena.children[0]
    if (!(floor instanceof Mesh)) throw new Error('expected the floor mesh first')
    expect((floor.geometry as CircleGeometry).parameters.radius).toBeCloseTo(
      8 + CONFIG.arenaApron,
      10,
    )
  })
})