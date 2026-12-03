/**
 * The arena figure — a dark stage against the fog (GDD §15 direction,
 * prototype geometry).
 *
 * Layout values live in config (ticket 02): the floor extends `arenaApron`
 * past `arenaRadius` so the disc fades into the mist instead of ending in a
 * hard visible edge, the guide rings sit at `arenaRingRatios` fractions of
 * the radius, and `arenaTickCount` marks divide the ring.
 */

import { BoxGeometry, CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, TorusGeometry } from 'three'
import type { Config } from '../config'

export function makeArena(config: Pick<Config, 'arenaRadius' | 'floorColor' | 'arenaApron' | 'arenaRingRatios' | 'arenaTickCount'>): Group {
  const arena = new Group()

  const floor = new Mesh(
    new CircleGeometry(config.arenaRadius + config.arenaApron, 96),
    new MeshStandardMaterial({ color: config.floorColor, roughness: 0.92, metalness: 0.05 }),
  )
  floor.rotation.x = -Math.PI / 2
  arena.add(floor)

  const quietRing = new MeshBasicMaterial({ color: 0x2a5f9e, transparent: true, opacity: 0.4 })
  const edgeRing = new MeshBasicMaterial({ color: 0x3f8fd9, transparent: true, opacity: 0.85 })
  const ratios = config.arenaRingRatios
  for (let i = 0; i < ratios.length; i++) {
    const ring = new Mesh(
      new TorusGeometry(config.arenaRadius * (ratios[i] as number), 0.03, 6, 96),
      i === ratios.length - 1 ? edgeRing : quietRing,
    )
    ring.rotation.x = Math.PI / 2
    arena.add(ring)
  }

  const tick = new MeshBasicMaterial({ color: 0x24466e, transparent: true, opacity: 0.7 })
  for (let i = 0; i < config.arenaTickCount; i++) {
    const angle = (i / config.arenaTickCount) * Math.PI * 2
    const mark = new Mesh(new BoxGeometry(0.05, 0.02, 0.7), tick)
    mark.position.set(
      Math.sin(angle) * config.arenaRadius * 0.875,
      0.011,
      Math.cos(angle) * config.arenaRadius * 0.875,
    )
    mark.rotation.y = angle
    arena.add(mark)
  }

  return arena
}