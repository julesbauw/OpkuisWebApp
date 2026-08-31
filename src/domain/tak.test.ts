import { describe, expect, it } from 'vitest'
import { compareByTak, groupByTak, isTak, takOrder, TAKKEN, ZONDER_TAK } from './tak'
import type { Tak } from './tak'

const lid = (name: string, tak: Tak | null) => ({ name, tak })

describe('takken', () => {
  it('houdt de afgesproken orde aan', () => {
    expect([...TAKKEN]).toEqual(['Bever', 'Welpen', 'Wolven', 'JVG', 'VG', 'Seniors'])
  })

  it('herkent enkel geldige takken', () => {
    expect(isTak('Welpen')).toBe(true)
    expect(isTak('welpen')).toBe(false)
    expect(isTak('Kapoenen')).toBe(false)
    expect(isTak(undefined)).toBe(false)
    expect(isTak(null)).toBe(false)
  })

  it('zet users zonder tak achteraan', () => {
    expect(takOrder(null)).toBeGreaterThan(takOrder('Seniors'))
  })
})

describe('compareByTak', () => {
  it('sorteert op tak, en daarbinnen op naam', () => {
    const gesorteerd = [
      lid('zeepaardje', 'Seniors'),
      lid('bizon', 'Welpen'),
      lid('aap', 'Seniors'),
      lid('lama', 'Bever'),
      lid('naamloos', null),
      lid('adelaar', 'Welpen'),
    ]
      .sort(compareByTak)
      .map((l) => `${l.tak ?? '-'}/${l.name}`)

    expect(gesorteerd).toEqual([
      'Bever/lama',
      'Welpen/adelaar',
      'Welpen/bizon',
      'Seniors/aap',
      'Seniors/zeepaardje',
      '-/naamloos',
    ])
  })
})

describe('groupByTak', () => {
  it('groepeert in de vaste orde en laat lege takken weg', () => {
    const groups = groupByTak([
      lid('a', 'VG'),
      lid('b', 'Bever'),
      lid('c', 'VG'),
    ])
    expect(groups.map((g) => g.label)).toEqual(['Bever', 'VG'])
    expect(groups[1].items.map((i) => i.name)).toEqual(['a', 'c'])
  })

  it('zet users zonder tak in een eigen groep achteraan', () => {
    const groups = groupByTak([lid('x', null), lid('y', 'Wolven')])
    expect(groups.map((g) => g.label)).toEqual(['Wolven', ZONDER_TAK])
    expect(groups[1].items.map((i) => i.name)).toEqual(['x'])
  })

  it('behoudt iedereen', () => {
    const leden = [lid('a', 'Bever'), lid('b', null), lid('c', 'Seniors'), lid('d', 'Bever')]
    const totaal = groupByTak(leden).reduce((n, g) => n + g.items.length, 0)
    expect(totaal).toBe(leden.length)
  })
})
