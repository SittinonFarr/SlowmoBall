import { describe, expect, it } from 'vitest'
import { normalizeDodgeKey } from './input'

describe('normalizeDodgeKey — dodge bindings (GDD §5)', () => {
  it('maps WASD to the camera-relative directions', () => {
    expect(normalizeDodgeKey('w')).toBe('forward')
    expect(normalizeDodgeKey('a')).toBe('left')
    expect(normalizeDodgeKey('s')).toBe('back')
    expect(normalizeDodgeKey('d')).toBe('right')
  })

  it('maps the arrow keys to the same directions', () => {
    expect(normalizeDodgeKey('ArrowUp')).toBe('forward')
    expect(normalizeDodgeKey('ArrowLeft')).toBe('left')
    expect(normalizeDodgeKey('ArrowDown')).toBe('back')
    expect(normalizeDodgeKey('ArrowRight')).toBe('right')
  })

  it('ignores every other key — no hidden bindings', () => {
    expect(normalizeDodgeKey('Shift')).toBeNull()
    expect(normalizeDodgeKey(' ')).toBeNull()
    expect(normalizeDodgeKey('r')).toBeNull()
    expect(normalizeDodgeKey('')).toBeNull()
  })
})