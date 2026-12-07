/**
 * Keyboard + mouse input (GDD §5).
 *
 * Dodge presses are discrete: key repeat is swallowed, so holding a key
 * grants nothing — there is no held velocity and no walking (GDD §6).
 * Mouse-look prefers pointer lock and falls back to drag-look when the lock
 * is refused (itch.io embeds can refuse it).
 *
 * `normalizeDodgeKey` is the pure unit seam; `attachInput` is DOM glue that
 * the browser pass verifies.
 */

import type { DodgeDirection } from './player'

/** Map a raw `KeyboardEvent.key` to a dodge direction, or null if it is not one. */
export function normalizeDodgeKey(raw: string): DodgeDirection | null {
  switch (raw.toLowerCase()) {
    case 'w':
    case 'arrowup':
      return 'forward'
    case 's':
    case 'arrowdown':
      return 'back'
    case 'a':
    case 'arrowleft':
      return 'left'
    case 'd':
    case 'arrowright':
      return 'right'
    default:
      return null
  }
}

/** True for the restart key (R) — works from play or the game-over screen (GDD §13). */
export function isRestartKey(raw: string): boolean {
  return raw.toLowerCase() === 'r'
}

/** Drag-look runs hotter than pointer lock (prototype). */
const DRAG_LOOK_GAIN = 1.4

export interface InputHooks {
  /** One discrete dodge press (never on key repeat). */
  onDodge(direction: DodgeDirection): void
  /** Mouse-look deltas, gain-matched between lock and drag modes. */
  onLook(movementX: number, movementY: number): void
  /** The restart key, from play or the game-over screen (never on key repeat). */
  onRestart(): void
}

/** Request pointer lock, tolerating environments where it is refused. */
function requestLock(canvas: HTMLElement): void {
  try {
    const request = canvas.requestPointerLock() as unknown as Promise<void> | undefined
    if (request && typeof request.catch === 'function') {
      request.catch(() => {
        /* lock refused — drag-look still works */
      })
    }
  } catch {
    /* lock unavailable — drag-look still works */
  }
}

/**
 * Wire keyboard + mouse to the game. Returns a detach function for teardown.
 */
export function attachInput(document: Document, canvas: HTMLElement, hooks: InputHooks): () => void {
  let locked = false
  let dragging = false
  let lastX: number | null = null
  let lastY: number | null = null

  const onKeyDown = (event: KeyboardEvent): void => {
    if (isRestartKey(event.key)) {
      if (!event.repeat) hooks.onRestart()
      return
    }
    const direction = normalizeDodgeKey(event.key)
    if (direction === null) return
    event.preventDefault() // arrows must not scroll the page
    if (!event.repeat) hooks.onDodge(direction)
  }

  const onPointerLockChange = (): void => {
    locked = document.pointerLockElement === canvas
  }

  const onClick = (): void => {
    if (!locked) requestLock(canvas)
  }

  const onMouseDown = (): void => {
    dragging = true
  }

  const onMouseUp = (): void => {
    dragging = false
    lastX = null
    lastY = null
  }

  const onMouseMove = (event: MouseEvent): void => {
    if (locked) {
      hooks.onLook(event.movementX, event.movementY)
      return
    }
    if (dragging && lastX !== null && lastY !== null) {
      hooks.onLook(
        (event.clientX - lastX) * DRAG_LOOK_GAIN,
        (event.clientY - lastY) * DRAG_LOOK_GAIN,
      )
    }
    lastX = event.clientX
    lastY = event.clientY
  }

  const onContextMenu = (event: MouseEvent): void => {
    event.preventDefault() // GDD §5: context menu suppressed
  }

  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('pointerlockchange', onPointerLockChange)
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
  canvas.addEventListener('click', onClick)
  canvas.addEventListener('mousedown', onMouseDown)
  canvas.addEventListener('contextmenu', onContextMenu)

  return () => {
    document.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('pointerlockchange', onPointerLockChange)
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
    canvas.removeEventListener('click', onClick)
    canvas.removeEventListener('mousedown', onMouseDown)
    canvas.removeEventListener('contextmenu', onContextMenu)
  }
}