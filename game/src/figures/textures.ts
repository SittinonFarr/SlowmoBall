/**
 * Code-drawn sprite textures (prototype `makeRadialTexture`) — DOM glue.
 *
 * These need a 2D canvas, so the figure seams take the finished texture
 * as an injected parameter and stay unit-testable without a DOM; the
 * browser pass verifies the actual pixels.
 */

import { CanvasTexture, SRGBColorSpace } from 'three'

/**
 * The shared white radial glow: hot at the centre, gone at the edge
 * (prototype `glowTex`). Sprites tint it per use — ball glow, thrower
 * charge, arena base rings.
 */
export function makeGlowTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128

  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.25, 'rgba(255,255,255,0.55)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace // the canvas is authored in sRGB
  return texture
}
