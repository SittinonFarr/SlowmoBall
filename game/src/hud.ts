/**
 * The DOM HUD (GDD §13): top-left survival time and best. Wave banner and
 * the meter join with their tickets (05, 04).
 *
 * `formatTime` is the pure seam (one decimal, prototype style); DOM wiring
 * is thin glue and stays out of the unit tests.
 */

const HUD_STYLE = `
  position: fixed;
  top: 16px;
  left: 20px;
  z-index: 10;
  font: 600 15px/1.4 ui-monospace, 'Cascadia Mono', 'Segoe UI Mono', monospace;
  letter-spacing: 0.08em;
  color: #9fd8ff;
  text-shadow: 0 0 8px rgba(60, 160, 220, 0.55);
  user-select: none;
  pointer-events: none;
  white-space: pre;
`

// Prototype .best: the quieter second line under the timer.
const BEST_STYLE = 'color: #9db8cc; font-size: 13px;'

/** One decimal, prototype style — the HUD renders this as `TIME ${formatTime(t)}`. */
export function formatTime(seconds: number): string {
  return Math.max(0, seconds).toFixed(1)
}

export interface Hud {
  root: HTMLDivElement
  /** Update the survival readout (seconds). */
  setTime(seconds: number): void
  /** Update the best-time readout (seconds). */
  setBest(seconds: number): void
}

export function createHud(): Hud {
  const root = document.createElement('div')
  root.id = 'hud'
  root.style.cssText = HUD_STYLE

  const timeLabel = document.createElement('span')
  timeLabel.textContent = 'TIME '
  const time = document.createElement('span')
  const bestLabel = document.createElement('span')
  bestLabel.textContent = '\nBEST '
  bestLabel.style.cssText = BEST_STYLE
  const best = document.createElement('span')
  best.style.cssText = BEST_STYLE
  root.append(timeLabel, time, bestLabel, best)

  const hud: Hud = {
    root,
    setTime(seconds: number): void {
      time.textContent = formatTime(seconds)
    },
    setBest(seconds: number): void {
      best.textContent = formatTime(seconds)
    },
  }
  document.body.append(root)
  return hud
}