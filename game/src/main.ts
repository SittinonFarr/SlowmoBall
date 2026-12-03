/**
 * Boot: renderer, camera, resize, and the decoupled frame loop (GDD §21).
 *
 * The loop is a thin shell: simulation runs in fixed steps inside
 * `advance` (GDD §23), rendering runs once per frame, and all figures and
 * values come from the seams (`figures/`, `config.ts`).
 */

import * as THREE from 'three'
import { CONFIG } from './config'
import { applyDodge, createPlayerState, stepPlayer } from './player'
import { applyMouseLook, createCameraState, dodgeBasis, placeCamera } from './camera'
import { advance, createClock } from './engine'
import { makeScene } from './scene'
import { createHud } from './hud'
import { attachInput } from './input'

const renderer = new THREE.WebGLRenderer({ antialias: true })
// Cap pixel ratio (GDD §19 performance rules).
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

// Prototype FOV (72) and far plane (300).
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 300)

const { scene, player } = makeScene(CONFIG)

// Simulation state.
const playerState = createPlayerState()
const cameraState = createCameraState()
const clock = createClock()
let survivalTime = 0

// Dodge presses travel along the camera-relative basis (GDD §5–6).
attachInput(document, renderer.domElement, {
  onDodge(direction) {
    applyDodge(playerState, direction, dodgeBasis(cameraState.yaw), CONFIG)
  },
  onLook(movementX, movementY) {
    applyMouseLook(cameraState, movementX, movementY, CONFIG)
  },
})

const hud = createHud()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

let last = performance.now()

function frame(now: number): void {
  const wallDt = (now - last) / 1000
  last = now

  // timeScale 1 for now — slow-mo (ticket 04) eases this toward 0.25.
  advance(clock, wallDt, 1, CONFIG, (dt) => {
    stepPlayer(playerState, dt, CONFIG)
    survivalTime += dt
  })

  // Render side: sync the figure, orbit the camera, paint the HUD.
  player.position.set(playerState.x, 0, playerState.z)
  placeCamera(camera, cameraState, playerState, CONFIG)
  hud.setTime(survivalTime)

  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)