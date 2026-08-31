/**
 * De takken, in de orde waarin ze altijd getoond worden: van jongste naar
 * oudste. Deze volgorde is de bron van waarheid — de UI sorteert er op, dus
 * herschikken van deze array herschikt de hele app.
 */
export const TAKKEN = ['Bever', 'Welpen', 'Wolven', 'JVG', 'VG', 'Seniors'] as const

export type Tak = (typeof TAKKEN)[number]

/** Users die (nog) geen tak hebben, komen als laatste groep. */
export const ZONDER_TAK = 'Zonder tak'

export function isTak(value: unknown): value is Tak {
  return typeof value === 'string' && (TAKKEN as readonly string[]).includes(value)
}

/** Positie in TAKKEN; een lege tak sorteert achteraan. */
export function takOrder(tak: Tak | null): number {
  return tak === null ? TAKKEN.length : TAKKEN.indexOf(tak)
}

/** Sorteert eerst op tak, daarbinnen alfabetisch op naam. */
export function compareByTak<T extends { tak: Tak | null; name: string }>(a: T, b: T): number {
  return takOrder(a.tak) - takOrder(b.tak) || a.name.localeCompare(b.name, 'nl')
}

export type TakGroup<T> = { tak: Tak | null; label: string; items: T[] }

/**
 * Deelt users op in groepen per tak, in de vaste orde. Lege takken vallen weg,
 * zodat een household zonder Bevers ook geen leeg kopje krijgt.
 */
export function groupByTak<T extends { tak: Tak | null; name: string }>(
  items: readonly T[],
): TakGroup<T>[] {
  const groups: TakGroup<T>[] = [
    ...TAKKEN.map((tak) => ({ tak: tak as Tak | null, label: tak as string, items: [] as T[] })),
    { tak: null, label: ZONDER_TAK, items: [] as T[] },
  ]

  for (const item of items) {
    const group = groups.find((g) => g.tak === item.tak) ?? groups[groups.length - 1]
    group.items.push(item)
  }

  for (const group of groups) {
    group.items.sort((a, b) => a.name.localeCompare(b.name, 'nl'))
  }

  return groups.filter((g) => g.items.length > 0)
}
