import { describe, expect, it } from 'vitest'
import { DiceError, parseExpression, randomInt, rollExpression } from './dice'

function fixedRng(values: number[]) {
  let cursor = 0
  return (min: number, max: number) => {
    const value = values[cursor++] ?? min
    if (value < min || value > max) {
      throw new Error(`rng value ${value} outside ${min}-${max}`)
    }
    return value
  }
}

describe('parseExpression', () => {
  it('expands the d20 shorthand', () => {
    expect(parseExpression('d20')).toEqual({
      groups: [{ count: 1, sides: 20 }],
      modifier: 0,
      normalized: '1d20',
    })
  })

  it('parses dice with a positive modifier', () => {
    expect(parseExpression('2d6 + 3')).toMatchObject({
      groups: [{ count: 2, sides: 6 }],
      modifier: 3,
      normalized: '2d6+3',
    })
  })

  it('is case and whitespace tolerant for keep rules', () => {
    expect(parseExpression(' 4D6 KH 3 - 1 ')).toMatchObject({
      groups: [{ count: 4, sides: 6, keep: { mode: 'highest', count: 3 } }],
      modifier: -1,
      normalized: '4d6kh3-1',
    })
  })

  it('supports multiple dice groups', () => {
    expect(parseExpression('1d8+2d6-2')).toMatchObject({
      groups: [
        { count: 1, sides: 8 },
        { count: 2, sides: 6 },
      ],
      modifier: -2,
      normalized: '1d8+2d6-2',
    })
  })

  it.each(['', 'abc', '0d6', 'd1', '2d6kh3', '2d6kl0', '-2d6', '2d6++3'])(
    'rejects invalid expression %j',
    (expression) => {
      expect(() => parseExpression(expression)).toThrow(DiceError)
    },
  )
})

describe('rollExpression', () => {
  it('keeps the highest dice and marks dropped dice', () => {
    const result = rollExpression('4d6kh3', { rng: fixedRng([1, 4, 2, 3]), now: () => 1000 })

    expect(result.total).toBe(9)
    expect(result.createdAt).toBe(1000)
    expect(result.expression).toBe('4d6kh3')
    expect(result.groups[0].values.map((die) => die.value)).toEqual([1, 4, 2, 3])
    expect(result.groups[0].values.map((die) => die.kept)).toEqual([false, true, true, true])
  })

  it('keeps the lowest die for disadvantage', () => {
    const result = rollExpression('2d20kl1', { rng: fixedRng([17, 8]), mode: 'disadvantage' })

    expect(result.total).toBe(8)
    expect(result.mode).toBe('disadvantage')
    expect(result.groups[0].values.map((die) => die.kept)).toEqual([false, true])
  })

  it('adds modifiers to the kept dice total', () => {
    const result = rollExpression('1d20+5', { rng: fixedRng([10]) })

    expect(result.total).toBe(15)
    expect(result.modifier).toBe(5)
  })

  it('breaks keep ties by original position', () => {
    const result = rollExpression('2d6kh1', { rng: fixedRng([6, 6]) })

    expect(result.total).toBe(6)
    expect(result.groups[0].values.map((die) => die.kept)).toEqual([true, false])
  })
})

describe('randomInt', () => {
  it('stays within inclusive bounds', () => {
    for (let i = 0; i < 200; i += 1) {
      const value = randomInt(1, 6)
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(6)
    }
  })
})
