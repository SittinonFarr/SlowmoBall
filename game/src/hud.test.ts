import { describe, expect, it } from 'vitest'
import { formatTime } from './hud'

describe('formatTime — the survival readout (GDD §13)', () => {
  it('renders seconds with one decimal, prototype style', () => {
    expect(formatTime(0)).toBe('0.0')
    expect(formatTime(12.34)).toBe('12.3')
    expect(formatTime(61.256)).toBe('61.3')
    expect(formatTime(543.98)).toBe('544.0')
  })

  it('never shows negative time on the HUD', () => {
    expect(formatTime(-1)).toBe('0.0')
  })
})