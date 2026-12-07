/**
 * Run lifecycle (GDD §6, §8, §13): the survival clock, the death beat,
 * and the restart that begins a new run.
 *
 * Death is a beat, not a cut: the run keeps its `play` phase for
 * `deathDelay` seconds of *real* time while the world eases into the
 * GDD §6 death slow-mo (the caller keeps stepping the world at a slowed
 * time scale — the player is frozen, the storm is not). Survival time
 * stops the instant the hit lands; the game-over phase only flips once
 * the beat is over. R restarts instantly from either phase.
 *
 * A faithful split of the prototype's `tick` / `die` / `startRun` /
 * frame-loop death handling, with no three and no DOM.
 */

import type { Config } from './config'

export type GamePhase = 'play' | 'gameover'

export interface RunState {
  phase: GamePhase
  alive: boolean
  /** Survived time in simulation seconds — frozen from the moment of death. */
  time: number
  /** Real-time seconds accumulated since the hit. */
  deathT: number
}

export function createRunState(): RunState {
  return { phase: 'play', alive: true, time: 0, deathT: 0 }
}

/**
 * One fixed simulation step for the run's own clock. Survival time accrues
 * only while alive and playing — the death beat and the game-over screen
 * never add to it.
 */
export function stepRun(state: RunState, dt: number): void {
  if (state.alive && state.phase === 'play') state.time += dt
}

/**
 * Register the hit (GDD §8: one hit ends the run). Idempotent, like the
 * prototype's `die()` — the second ball through a dead player changes
 * nothing. Best-time bookkeeping is the caller's (`scoring.ts`).
 */
export function kill(state: RunState): void {
  if (!state.alive) return
  state.alive = false
  state.deathT = 0
}

/**
 * Advance the death beat by real (unscaled) time. Once the beat outlasts
 * `deathDelay` — strictly greater, prototype frame-loop faithful — the run
 * flips to `gameover` and the beat stops counting.
 */
export function stepDeathBeat(
  state: RunState,
  realDt: number,
  config: Pick<Config, 'deathDelay'>,
): void {
  if (state.alive || state.phase !== 'play') return
  state.deathT += realDt
  if (state.deathT > config.deathDelay) state.phase = 'gameover'
}

/** Reset for a new run — everything back to the fresh state. */
export function restart(state: RunState): void {
  state.phase = 'play'
  state.alive = true
  state.time = 0
  state.deathT = 0
}
