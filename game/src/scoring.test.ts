import { describe, expect, it } from 'vitest'
import { BEST_KEY, loadBest, saveBest } from './scoring'

/** A Map-backed stand-in for localStorage. */
function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial))
  return {
    length: map.size,
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => [...map.keys()][index] ?? null,
    removeItem: (key: string) => map.delete(key),
    setItem: (key: string, value: string) => void map.set(key, value),
  }
}

/** A storage whose every call throws — private mode, quota, whatever. */
function throwingStorage(): Storage {
  const boom = (): never => {
    throw new Error('storage unavailable')
  }
  return {
    length: 0,
    clear: boom,
    getItem: boom,
    key: () => null,
    removeItem: boom,
    setItem: boom,
  }
}

describe('loadBest — the persisted best (GDD §13)', () => {
  it('returns 0 when nothing is stored yet', () => {
    expect(loadBest(fakeStorage())).toBe(0)
  })

  it('reads the stored seconds back', () => {
    expect(loadBest(fakeStorage({ [BEST_KEY]: '12.3' }))).toBeCloseTo(12.3, 10)
  })

  it('treats garbage as "no best yet"', () => {
    expect(loadBest(fakeStorage({ [BEST_KEY]: 'not a number' }))).toBe(0)
    expect(loadBest(fakeStorage({ [BEST_KEY]: '' }))).toBe(0)
    expect(loadBest(fakeStorage({ [BEST_KEY]: '-7' }))).toBe(0)
  })

  it('survives a storage that throws — the run just starts without a best', () => {
    expect(loadBest(throwingStorage())).toBe(0)
  })
})

describe('saveBest — persist on death (prototype die())', () => {
  it('round-trips through storage under the shared key', () => {
    const storage = fakeStorage()
    saveBest(storage, 45.6)
    expect(storage.getItem(BEST_KEY)).toBe('45.6')
    expect(loadBest(storage)).toBeCloseTo(45.6, 10)
  })

  it('never throws, even when storage does', () => {
    expect(() => saveBest(throwingStorage(), 10)).not.toThrow()
  })
})
