import { AmbientLight, BoxGeometry, Color, Mesh, MeshStandardMaterial, PointLight, Scene } from 'three'

/**
 * The blank scene: a placeholder that proves the stack runs.
 * Replaced by the real arena (ticket 02).
 */
export function makeBlankScene(): Scene {
  const scene = new Scene()
  scene.background = new Color(0x05070d)

  const object = new Mesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0a3a44 }),
  )
  scene.add(object)

  scene.add(new AmbientLight(0x404060, 2))
  const key = new PointLight(0xffffff, 40)
  key.position.set(4, 5, 4)
  scene.add(key)

  return scene
}