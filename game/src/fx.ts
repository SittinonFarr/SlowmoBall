/**
 * Full-screen feedback (GDD §6): the red hit vignette that marks the
 * death beat. DOM glue — thin enough that the browser pass verifies it;
 * no unit seam hides in here.
 */

export interface Fx {
  /** Toggle the hit vignette (on at death, off on restart). */
  setHit(on: boolean): void
}

// Prototype #vignette: red rim creeping in from the edges, 0.18 s fade.
const VIGNETTE_STYLE = `
  position: fixed;
  inset: 0;
  z-index: 15;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.18s;
  background: radial-gradient(ellipse at center, rgba(255,40,20,0) 40%, rgba(255,30,10,0.30) 100%);
`

export function createFx(): Fx {
  const vignette = document.createElement('div')
  vignette.style.cssText = VIGNETTE_STYLE
  document.body.append(vignette)

  return {
    setHit(on: boolean): void {
      vignette.style.opacity = on ? '1' : '0'
    },
  }
}
