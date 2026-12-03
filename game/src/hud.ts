/**
 * The DOM HUD (GDD §13): top-left survival time. Wave banner, meter and best
 * score join with their tickets (04, 05, 09) — ticket 02 ships only the timer.
 *
 * `formatTime` is the pure seam (one decimal, prototype style); DOM wiring is
 * thin glue and stays out of the unit tests.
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

/** One decimal, prototype style — the HUD renders this as `TIME ${formatTime(t)}`. */
export function formatTime(seconds: number): string {
  return Math.max(0, seconds).toFixed(1)
}

export interface Hud {
  root: HTMLDivElement
  /** Update the survival readout (seconds). */
  setTime(seconds: number): void
}

export function createHud(): Hud {
  const root = document.createElement('div')
  root.id = 'hud'
  root.style.cssText = HUD_STYLE

  const label = document.createElement('span')
  label.textContent = 'TIME '
  const time = document.createElement('span')
  root.append(label, time)

  const hud: Hud = {
    root,
    setTime(seconds: number): void {
      time.textContent = formatTime(seconds)
    },
  }
  document.body.append(root)
  return hud
}