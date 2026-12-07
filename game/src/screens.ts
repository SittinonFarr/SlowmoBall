/**
 * The game-over screen (GDD §13, prototype `#gameover` overlay): "YOU
 * WERE HIT", the survived time, the persisted best, and the way back in —
 * R or a click, both restart instantly. DOM glue — the browser pass
 * verifies it.
 */

import { formatTime } from './hud'

export interface GameOverScreen {
  show(time: number, best: number): void
  hide(): void
}

// Prototype .overlay / .over-title / .over-line / .hint, restyled inline.
const OVERLAY_STYLE = `
  position: fixed;
  inset: 0;
  z-index: 20;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  background: rgba(4, 6, 10, 0.78);
  text-align: center;
  padding: 20px;
  font-family: system-ui, "Segoe UI", sans-serif;
`
const TITLE_STYLE = 'font-size: 44px; font-weight: 800; letter-spacing: 0.08em; color: #ff6a4d;'
const LINE_STYLE = 'font-size: 19px; color: #eaf6ff; font-family: ui-monospace, Consolas, monospace;'
const HINT_STYLE =
  'margin-top: 10px; font-size: 20px; color: #ffe9a8; letter-spacing: 0.06em; cursor: pointer;'

export function createGameOverScreen(onRestart: () => void): GameOverScreen {
  const overlay = document.createElement('div')
  overlay.style.cssText = OVERLAY_STYLE

  const title = document.createElement('div')
  title.textContent = 'YOU WERE HIT'
  title.style.cssText = TITLE_STYLE

  const timeLine = document.createElement('div')
  timeLine.style.cssText = LINE_STYLE

  const bestLine = document.createElement('div')
  bestLine.style.cssText = LINE_STYLE

  const hint = document.createElement('div')
  hint.textContent = 'PRESS R TO TRY AGAIN'
  hint.style.cssText = HINT_STYLE
  // Prototype @keyframes pulse, via the Web Animations API (no stylesheet).
  hint.animate(
    [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }],
    { duration: 1600, iterations: Number.POSITIVE_INFINITY, easing: 'ease-in-out' },
  )

  overlay.append(title, timeLine, bestLine, hint)

  // Clicking the overlay restarts too (prototype: click on gameover → startRun).
  overlay.addEventListener('click', onRestart)

  document.body.append(overlay)

  return {
    show(time: number, best: number): void {
      timeLine.textContent = `Survived ${formatTime(time)}s`
      bestLine.textContent = `Best ${formatTime(best)}s`
      overlay.style.display = 'flex'
    },
    hide(): void {
      overlay.style.display = 'none'
    },
  }
}
