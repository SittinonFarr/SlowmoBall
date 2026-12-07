/**
 * THE FACTORY SEAM (GDD §21): every figure comes from here.
 * `makeThrower(kind)`/archetype variants join at tickets 05–06.
 */

export { makeArena } from './arena'
export { makePlayer } from './player'
export { makeThrower, syncThrower } from './thrower'
export type { ThrowerFigure } from './thrower'
export { makeBall } from './ball'
export { makeGlowTexture } from './textures'
