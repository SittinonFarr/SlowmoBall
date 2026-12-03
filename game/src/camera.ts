/**
 * The third-person orbit camera (GDD §5).
 *
 * The camera floats behind the anchored player, turns with the mouse
 * (pointer lock), and its yaw defines the camera-relative basis every dodge
 * impulse travels along. Formulas are the prototype's, unchanged — they are
 * the tuned reference the playtest (ticket 10) will judge.
 */

import type { PerspectiveCamera } from 'three'
import type { Config } from './config'
import type { DodgeBasis } from './player'

export interface CameraState {
  yaw: number
  pitch: number
}

/** The prototype opens at yaw 0.85π, pitch 0.45. */
export function createCameraState(): CameraState {
  return { yaw: Math.PI * 0.85, pitch: 0.45 }
}

/**
 * Mouse-look, pointer-lock deltas in, yaw/pitch out.
 * Horizontal motion turns the camera; vertical motion pitches it, clamped to
 * `[cameraPitchMin, cameraPitchMax]` (0.12–0.9 rad, GDD §5).
 */
export function applyMouseLook(
  state: CameraState,
  movementX: number,
  movementY: number,
  config: Pick<Config, 'mouseSensitivity' | 'cameraPitchMin' | 'cameraPitchMax'>,
): void {
  state.yaw -= movementX * config.mouseSensitivity
  const pitch = state.pitch + movementY * config.mouseSensitivity
  state.pitch = Math.min(config.cameraPitchMax, Math.max(config.cameraPitchMin, pitch))
}

/**
 * Ground-plane basis a dodge press travels along, derived from the camera yaw.
 * yaw = 0 → forward (0, -1), right (1, 0); right is 90° clockwise from forward
 * (prototype: `rx = -fz, rz = fx`).
 */
export function dodgeBasis(yaw: number): DodgeBasis {
  const fx = -Math.sin(yaw)
  const fz = -Math.cos(yaw)
  return { fx, fz, rx: -fz, rz: fx }
}

/** Chest height — the orbit's look target (prototype). */
export const PLAYER_LOOK_HEIGHT = 1.2

/** The `cameraHeight` starting value (GDD §23); the pivot of its trim formula. */
const CAMERA_HEIGHT_PIVOT = 3.4

/**
 * Place the orbit camera for this frame (prototype formula):
 * horizontally `cos(pitch) · distance` behind the player along yaw, vertically
 * `sin(pitch) · distance` above the chest, with `cameraHeight − 3.4` trimming
 * the height, always looking at the player's chest.
 */
export function placeCamera(
  camera: PerspectiveCamera,
  state: CameraState,
  player: { x: number; z: number },
  config: Pick<Config, 'cameraDistance' | 'cameraHeight'>,
): void {
  const horizontal = Math.max(0.5, Math.cos(state.pitch) * config.cameraDistance)
  const y =
    PLAYER_LOOK_HEIGHT +
    Math.sin(state.pitch) * config.cameraDistance +
    (config.cameraHeight - CAMERA_HEIGHT_PIVOT)

  camera.position.set(
    player.x + Math.sin(state.yaw) * horizontal,
    y,
    player.z + Math.cos(state.yaw) * horizontal,
  )
  camera.lookAt(player.x, PLAYER_LOOK_HEIGHT, player.z)
}