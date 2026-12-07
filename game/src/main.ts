/**
 * Boot: renderer, camera, resize, and the decoupled frame loop (GDD §21).
 *
 * The loop is a thin shell: simulation runs in fixed steps inside
 * `advance` (GDD §23), rendering runs once per frame, and all figures and
 * values come from the seams (`figures/`, `config.ts`).
 *
 * Ticket 03 adds the storm and the death–restart cycle (GDD §6, §8, §9,
 * §13): the thrower ring, leading balls, the death beat — the world keeps
 * turning in slow-mo while the player is frozen — the game-over screen,
 * the persisted best, and the instant R restart.
 */

import * as THREE from 'three'
import { CONFIG } from './config'
import { applyDodge, createPlayerState, stepPlayer } from './player'
import { applyMouseLook, createCameraState, dodgeBasis, placeCamera } from './camera'
import { advance, createClock, easeTimeScale } from './engine'
import { makeScene } from './scene'
import { createHud } from './hud'
import { attachInput } from './input'
import { createRunState, kill, restart, stepDeathBeat, stepRun } from './state'
import { loadBest, saveBest } from './scoring'
import { aimThrow, createThrowerRing, stepThrowers } from './throwers'
import type { ThrowerSim } from './throwers'
import { createBall, stepBalls } from './projectiles'
import type { Ball } from './projectiles'
import { isHit } from './collision'
import { makeBall, makeGlowTexture, makeThrower, syncThrower } from './figures'
import type { ThrowerFigure } from './figures'
import { createFx } from './fx'
import { createGameOverScreen } from './screens'

const renderer = new THREE.WebGLRenderer({ antialias: true })
// Cap pixel ratio (GDD §19 performance rules).
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

// Prototype FOV (72) and far plane (300).
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 300)

const glow = makeGlowTexture()
const { scene, player } = makeScene(CONFIG)

// Simulation state.
let playerState = createPlayerState()
let cameraState = createCameraState()
const clock = createClock()
const run = createRunState()

// The storm: thrower sims with their figures, balls in flight with theirs.
let ring: ThrowerSim[] = []
let throwerFigures: ThrowerFigure[] = []
const balls: Ball[] = []
const ballFigures: { sim: Ball; figure: THREE.Group }[] = []

// Real-time pacing and the persisted best (GDD §13).
let timeScale = 1
let best = loadBest(window.localStorage)
let gameOverShown = false

const rng = Math.random

function clearBalls(): void {
  for (const { figure } of ballFigures) scene.remove(figure)
  ballFigures.length = 0
  balls.length = 0
}

function buildRing(): void {
  for (const figure of throwerFigures) scene.remove(figure.group)
  throwerFigures = []
  ring = createThrowerRing(CONFIG, rng)
  for (const sim of ring) {
    const figure = makeThrower(glow)
    figure.group.position.set(sim.x, 0, sim.z)
    figure.group.lookAt(0, 0, 0) // facing the centre (GDD §9)
    scene.add(figure.group)
    throwerFigures.push(figure)
  }
}

/** A thrower finished its wind-up: spawn the ball at its hand (prototype throwBall). */
function onThrow(thrower: ThrowerSim): void {
  const figure = throwerFigures[thrower.index]
  if (!figure) return

  const origin = new THREE.Vector3()
  figure.hand.getWorldPosition(origin)

  const speed = CONFIG.baseBallSpeed
  const dir = aimThrow(
    { x: origin.x, y: origin.y, z: origin.z },
    { x: playerState.x, z: playerState.z, vx: playerState.vx, vz: playerState.vz },
    CONFIG,
    rng,
  )

  const sim = createBall(origin.x, origin.y, origin.z, dir.x * speed, dir.y * speed, dir.z * speed)
  balls.push(sim)

  const figure2 = makeBall(dir, speed, glow, CONFIG)
  figure2.position.set(origin.x, origin.y, origin.z)
  scene.add(figure2)
  ballFigures.push({ sim, figure: figure2 })
}

/** One hit is death (GDD §8): freeze the run's clock, keep the best, mark the beat. */
function die(): void {
  if (!run.alive) return
  kill(run)
  best = Math.max(best, run.time)
  saveBest(window.localStorage, best)
  fx.setHit(true)
  hud.setBest(best)
  try {
    document.exitPointerLock() // prototype: drop the lock so the cursor returns
  } catch {
    /* not locked */
  }
}

function checkHits(): void {
  if (!run.alive) return
  for (const ball of balls) {
    if (isHit(ball, playerState, CONFIG)) {
      die()
      return
    }
  }
}

/** R or a click: a brand-new run, instantly (prototype startRun). */
function restartRun(): void {
  restart(run)
  clearBalls()
  playerState = createPlayerState()
  cameraState = createCameraState()
  timeScale = 1
  buildRing()
  fx.setHit(false)
  gameOverScreen.hide()
  gameOverShown = false
}

const hud = createHud()
const fx = createFx()
const gameOverScreen = createGameOverScreen(restartRun)

// Dodge presses travel along the camera-relative basis (GDD §5–6) and are
// gated on being alive — the death beat freezes the player, not the storm.
attachInput(document, renderer.domElement, {
  onDodge(direction) {
    if (!run.alive) return
    applyDodge(playerState, direction, dodgeBasis(cameraState.yaw), CONFIG)
  },
  onLook(movementX, movementY) {
    applyMouseLook(cameraState, movementX, movementY, CONFIG)
  },
  onRestart() {
    restartRun()
  },
})

hud.setBest(best)
buildRing()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

let last = performance.now()

function frame(now: number): void {
  const wallDt = Math.min(Math.max((now - last) / 1000, 0), CONFIG.frameDtCap)
  last = now

  // The death beat counts real time while the world eases into slow-mo (GDD §6).
  stepDeathBeat(run, wallDt, CONFIG)
  timeScale = easeTimeScale(timeScale, run.alive ? 1 : CONFIG.deathTimeScale, wallDt, CONFIG)

  // Under the game-over overlay the storm halts; through the death beat it
  // keeps turning — the player is frozen, the throwers are not.
  if (run.phase === 'play') {
    advance(clock, wallDt, timeScale, CONFIG, (dt) => {
      stepRun(run, dt)
      if (run.alive) stepPlayer(playerState, dt, CONFIG)
      stepThrowers(ring, dt, CONFIG, rng, onThrow)
      stepBalls(balls, dt, CONFIG)
      checkHits()
    })
  }

  if (run.phase === 'gameover' && !gameOverShown) {
    gameOverScreen.show(run.time, best)
    gameOverShown = true
  }

  // Render side: sync figures, orbit the camera, paint the HUD.
  player.position.set(playerState.x, 0, playerState.z)
  placeCamera(camera, cameraState, playerState, CONFIG)
  for (const [i, sim] of ring.entries()) syncThrower(throwerFigures[i]!, sim, CONFIG)

  // Cull and move the ball figures to match their sims.
  for (let i = ballFigures.length - 1; i >= 0; i--) {
    const pair = ballFigures[i]!
    if (!balls.includes(pair.sim)) {
      scene.remove(pair.figure)
      ballFigures.splice(i, 1)
    } else {
      pair.figure.position.set(pair.sim.x, pair.sim.y, pair.sim.z)
    }
  }

  hud.setTime(run.time)

  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)
