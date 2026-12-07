/**
 * The simulation clock (GDD §23): fixed-timestep logic, decoupled render.
 *
 * Wall-clock time accrues into an accumulator after a safety cap;
 * `timeScale` multiplies the accumulator so slow-mo (ticket 04) slows the
 * whole simulation uniformly. Steps run at exactly `fixedStep` — never at
 * render rate — and a per-frame guard stops death spirals after hitches.
 */

import type { Config } from './config'

export interface SimClock {
  /** Leftover wall time (already time-scaled) that has not made a whole step yet. */
  accumulator: number
}

export function createClock(): SimClock {
  return { accumulator: 0 }
}

/**
 * Ease the frame's time scale toward its target in *real* time
 * (prototype frame loop: `timeScale += (target − timeScale) ×
 * min(1, slowmoLerp × realDt)`). The GDD §6 death beat eases toward
 * `deathTimeScale`; ticket 04's held slow-mo eases toward `slowmoScale`
 * with the same one-liner.
 */
export function easeTimeScale(
  current: number,
  target: number,
  realDt: number,
  config: Pick<Config, 'slowmoLerp'>,
): number {
  return current + (target - current) * Math.min(1, config.slowmoLerp * realDt)
}

/**
 * Drain up to `maxStepsPerFrame` fixed steps from the accumulated delta.
 * Faithful to the prototype's frame loop: cap wall time, scale it, then
 * `while (acc >= fixedStep && guard…)` tick and subtract.
 */
export function advance(
  clock: SimClock,
  wallDt: number,
  timeScale: number,
  config: Pick<Config, 'fixedStep' | 'frameDtCap' | 'maxStepsPerFrame'>,
  step: (dt: number) => void,
): void {
  clock.accumulator += Math.min(Math.max(wallDt, 0), config.frameDtCap) * timeScale

  let guard = 0
  while (clock.accumulator >= config.fixedStep && guard < config.maxStepsPerFrame) {
    step(config.fixedStep)
    clock.accumulator -= config.fixedStep
    guard++
  }
}