import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import { createRunState, kill, restart, stepDeathBeat, stepRun } from './state'

describe('createRunState — a fresh run', () => {
  it('starts playing, alive, with both clocks zeroed', () => {
    const state = createRunState()
    expect(state.phase).toBe('play')
    expect(state.alive).toBe(true)
    expect(state.time).toBe(0)
    expect(state.deathT).toBe(0)
  })
})

describe('stepRun — the survival clock (GDD §6)', () => {
  it('accrues simulation time while the run is alive', () => {
    const state = createRunState()
    stepRun(state, 0.5)
    stepRun(state, 0.25)
    expect(state.time).toBeCloseTo(0.75, 10)
  })

  it('freezes the moment the player dies — the beat never counts as survival', () => {
    const state = createRunState()
    stepRun(state, 1.2)
    kill(state)
    stepRun(state, 5)
    expect(state.time).toBeCloseTo(1.2, 10)
  })

  it('does not accrue after game over', () => {
    const state = createRunState()
    stepRun(state, 0.4)
    kill(state)
    stepDeathBeat(state, CONFIG.deathDelay + 0.1, CONFIG)
    stepRun(state, 3)
    expect(state.phase).toBe('gameover')
    expect(state.time).toBeCloseTo(0.4, 10)
  })
})

describe('kill — register the hit (GDD §8: one hit ends the run)', () => {
  it('flips the run to dead and starts the death beat at zero', () => {
    const state = createRunState()
    kill(state)
    expect(state.alive).toBe(false)
    expect(state.deathT).toBe(0)
  })

  it('is idempotent — a dead player cannot die again mid-beat', () => {
    const state = createRunState()
    kill(state)
    stepDeathBeat(state, 0.5, CONFIG)
    kill(state)
    // The second hit must not restart the beat.
    expect(state.deathT).toBeCloseTo(0.5, 10)
  })
})

describe('stepDeathBeat — the GDD §6 death slow-mo beat', () => {
  it('counts real time once the player is dead', () => {
    const state = createRunState()
    stepDeathBeat(state, 0.3, CONFIG)
    expect(state.deathT).toBe(0) // alive: nothing to count
    kill(state)
    stepDeathBeat(state, 0.3, CONFIG)
    expect(state.deathT).toBeCloseTo(0.3, 10)
  })

  it('flips to gameover only once the beat outlasts deathDelay', () => {
    const state = createRunState()
    kill(state)
    stepDeathBeat(state, CONFIG.deathDelay / 2, CONFIG)
    expect(state.phase).toBe('play')
    stepDeathBeat(state, CONFIG.deathDelay / 2, CONFIG)
    expect(state.deathT).toBeCloseTo(CONFIG.deathDelay, 10)
    expect(state.phase).toBe('play') // exactly at the delay: not over yet (prototype `>`)
    stepDeathBeat(state, Number.EPSILON, CONFIG)
    expect(state.phase).toBe('gameover')
  })

  it('stops counting once the game is over', () => {
    const state = createRunState()
    kill(state)
    stepDeathBeat(state, CONFIG.deathDelay + 1, CONFIG)
    expect(state.phase).toBe('gameover')
    const frozen = state.deathT
    stepDeathBeat(state, 5, CONFIG)
    expect(state.deathT).toBeCloseTo(frozen, 10)
  })
})

describe('restart — R starts a new run instantly (GDD §13)', () => {
  it('resets everything after a game over', () => {
    const state = createRunState()
    stepRun(state, 2.5)
    kill(state)
    stepDeathBeat(state, CONFIG.deathDelay + 0.5, CONFIG)
    expect(state.phase).toBe('gameover')

    restart(state)
    expect(state.phase).toBe('play')
    expect(state.alive).toBe(true)
    expect(state.time).toBe(0)
    expect(state.deathT).toBe(0)
  })

  it('also restarts mid-run — R works from play too', () => {
    const state = createRunState()
    stepRun(state, 1.5)
    restart(state)
    expect(state.alive).toBe(true)
    expect(state.time).toBe(0)
    stepRun(state, 0.1)
    expect(state.time).toBeCloseTo(0.1, 10)
  })
})
