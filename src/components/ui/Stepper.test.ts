import { describe, expect, it } from 'vitest'
import { parseCount } from './Stepper'

describe('parseCount', () => {
  it('leest een gewoon getal', () => {
    expect(parseCount('7', 0, 99)) .toBe(7)
  })

  it('klemt binnen min en max', () => {
    expect(parseCount('999', 0, 12)).toBe(12)
    expect(parseCount('0', 3, 99)).toBe(3)
  })

  it('geeft null bij lege of onbruikbare invoer, zodat de vorige waarde blijft', () => {
    expect(parseCount('', 0, 99)).toBeNull()
    expect(parseCount('   ', 0, 99)).toBeNull()
    expect(parseCount('abc', 0, 99)).toBeNull()
  })

  it('negeert tekens die geen cijfer zijn', () => {
    expect(parseCount('1a2', 0, 99)).toBe(12)
    expect(parseCount('-5', 0, 99)).toBe(5)
    expect(parseCount('3.9', 0, 99)).toBe(39)
  })

  it('houdt een leidende nul buiten de weg', () => {
    expect(parseCount('007', 0, 99)).toBe(7)
  })
})
