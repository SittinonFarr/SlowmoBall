/**
 * Scene composition: the dark stage, its lights, and the figures (GDD §15).
 *
 * Composition only — figures come from the factory seam (`src/figures/`) and
 * all values come from config. The player's pool of light rides the player
 * figure so it follows every dodge, exactly like the prototype.
 */

import {
  AmbientLight,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  PointLight,
  Scene,
} from 'three'
import type { Config } from './config'
import { makeArena } from './figures/arena'
import { makePlayer } from './figures/player'

export interface SceneContents {
  scene: Scene
  arena: Group
  player: Group
  /** The player's light; part of the "lit at the centre" read (GDD §15). */
  playerLight: PointLight
}

export function makeScene(config: Pick<Config, 'arenaRadius' | 'floorColor' | 'arenaApron' | 'arenaRingRatios' | 'arenaTickCount' | 'fogColor' | 'fogDensity'>): SceneContents {
  const scene = new Scene()
  // Background equals the fog colour so the arena dissolves into it seamlessly.
  scene.background = new Color(config.fogColor)
  scene.fog = new FogExp2(config.fogColor, config.fogDensity)

  const arena = makeArena(config)
  scene.add(arena)

  const player = makePlayer()
  scene.add(player)

  // The prototype's dark-stage rig.
  scene.add(new AmbientLight(0x28344a, 0.9))
  scene.add(new HemisphereLight(0x25375a, 0x090a10, 0.7))
  const rim = new DirectionalLight(0x88bbff, 0.35)
  rim.position.set(-8, 12, -6)
  scene.add(rim)

  const playerLight = new PointLight(0x66e0ff, 2.2, 16, 2)
  playerLight.position.set(0, 2.4, 0)
  player.add(playerLight)

  return { scene, arena, player, playerLight }
}