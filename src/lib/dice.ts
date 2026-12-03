/**
 * Dice expression parsing and rolling for DND Dicer.
 *
 * Supported syntax (case-insensitive, whitespace tolerant):
 *   2d6            roll two six-sided dice
 *   d20            shorthand for 1d20
 *   4d6kh3         roll 4d6, keep the highest 3
 *   2d20kl1        roll 2d20, keep the lowest 1
 *   1d8+2d6-2      multiple dice groups and modifiers
 */

export type RollMode = 'normal' | 'advantage' | 'disadvantage'

export interface KeepRule {
  mode: 'highest' | 'lowest'
  count: number
}

export interface DiceGroupSpec {
  count: number
  sides: number
  keep?: KeepRule
}

export interface ParsedExpression {
  groups: DiceGroupSpec[]
  modifier: number
  normalized: string
}

export interface DieValue {
  sides: number
  value: number
  kept: boolean
}

export interface DiceGroupResult extends DiceGroupSpec {
  values: DieValue[]
}

export interface RollResult {
  id: string
  expression: string
  mode: RollMode
  groups: DiceGroupResult[]
  modifier: number
  total: number
  createdAt: number
}

export type Rng = (min: number, max: number) => number

export class DiceError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DiceError'
  }
}

const MAX_DICE_PER_GROUP = 100
const MAX_SIDES = 1000

/** Parse a dice expression into a normalized, validated structure. */
export function parseExpression(input: string): ParsedExpression {
  const source = input.trim()
  if (!source) {
    throw new DiceError('请输入骰子表达式，例如 2d6+3')
  }

  const compact = source.toLowerCase().replace(/\s+/g, '')
  const termPattern = /([+-]?)(?:(\d*)d(\d+)(?:(kh|kl)(\d+))?|(\d+))/y

  const groups: DiceGroupSpec[] = []
  let modifier = 0
  let index = 0

  while (index < compact.length) {
    termPattern.lastIndex = index
    const match = termPattern.exec(compact)
    if (!match) {
      throw new DiceError(`无法解析表达式片段「${compact.slice(index)}」`)
    }

    const [, sign, countRaw, sidesRaw, keepMode, keepCountRaw, numberRaw] = match
    const signValue = sign === '-' ? -1 : 1

    if (sidesRaw) {
      const count = countRaw ? Number(countRaw) : 1
      const sides = Number(sidesRaw)

      if (signValue < 0) {
        throw new DiceError('骰子项不能取负数')
      }
      if (count < 1 || count > MAX_DICE_PER_GROUP) {
        throw new DiceError(`每组骰子数量需在 1-${MAX_DICE_PER_GROUP} 之间`)
      }
      if (sides < 2 || sides > MAX_SIDES) {
        throw new DiceError(`骰子面数需在 2-${MAX_SIDES} 之间`)
      }

      const group: DiceGroupSpec = { count, sides }
      if (keepMode) {
        const keepCount = Number(keepCountRaw)
        if (keepCount < 1 || keepCount > count) {
          throw new DiceError(`保留数量需在 1-${count} 之间`)
        }
        group.keep = { mode: keepMode === 'kh' ? 'highest' : 'lowest', count: keepCount }
      }
      groups.push(group)
    } else if (numberRaw) {
      modifier += signValue * Number(numberRaw)
    } else {
      throw new DiceError('无法解析表达式')
    }

    index = termPattern.lastIndex
  }

  if (groups.length === 0) {
    throw new DiceError('表达式至少需要一个骰子')
  }

  return {
    groups,
    modifier,
    normalized: normalize(groups, modifier),
  }
}

function normalize(groups: DiceGroupSpec[], modifier: number): string {
  const dicePart = groups.map(describeGroup).join('+')
  return `${dicePart}${formatModifier(modifier)}`
}

/** Rebuild the canonical notation for a dice group, e.g. 4d6kh3. */
export function describeGroup(group: DiceGroupSpec): string {
  const keep = group.keep
    ? `${group.keep.mode === 'highest' ? 'kh' : 'kl'}${group.keep.count}`
    : ''
  return `${group.count}d${group.sides}${keep}`
}

/** Format a modifier with an explicit sign, e.g. +3 / -2 / ''. */
export function formatModifier(modifier: number): string {
  if (modifier === 0) return ''
  return modifier > 0 ? `+${modifier}` : `${modifier}`
}

export function modeLabel(mode: RollMode): string | null {
  switch (mode) {
    case 'advantage':
      return '优势'
    case 'disadvantage':
      return '劣势'
    default:
      return null
  }
}

/** Cryptographically strong, unbiased integer in [min, max]. */
export function randomInt(min: number, max: number): number {
  const range = max - min + 1
  if (!Number.isFinite(range) || range <= 0) {
    throw new DiceError('无效的随机范围')
  }

  const cryptoApi = typeof globalThis === 'undefined' ? undefined : globalThis.crypto
  if (cryptoApi?.getRandomValues) {
    const limit = Math.floor(0x100000000 / range) * range
    const buffer = new Uint32Array(1)
    let value = 0
    do {
      cryptoApi.getRandomValues(buffer)
      value = buffer[0]
    } while (value >= limit)
    return min + (value % range)
  }

  return min + Math.floor(Math.random() * range)
}

export function createId(): string {
  const cryptoApi = typeof globalThis === 'undefined' ? undefined : globalThis.crypto
  if (cryptoApi?.randomUUID) {
    return cryptoApi.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

interface RollOptions {
  mode?: RollMode
  rng?: Rng
  now?: () => number
}

/** Parse and roll an expression, returning every die for display. */
export function rollExpression(input: string, options: RollOptions = {}): RollResult {
  const parsed = parseExpression(input)
  const rng = options.rng ?? randomInt
  const now = options.now ?? Date.now

  const groups: DiceGroupResult[] = parsed.groups.map((group) => {
    const values: DieValue[] = Array.from({ length: group.count }, () => ({
      sides: group.sides,
      value: rng(1, group.sides),
      kept: true,
    }))

    if (group.keep) {
      applyKeep(values, group.keep)
    }

    return { ...group, values }
  })

  const diceTotal = groups.reduce(
    (sum, group) =>
      sum + group.values.reduce((groupSum, die) => (die.kept ? groupSum + die.value : groupSum), 0),
    0,
  )

  return {
    id: createId(),
    expression: parsed.normalized,
    mode: options.mode ?? 'normal',
    groups,
    modifier: parsed.modifier,
    total: diceTotal + parsed.modifier,
    createdAt: now(),
  }
}

function applyKeep(values: DieValue[], keep: KeepRule): void {
  const ordered = values
    .map((die, index) => ({ index, value: die.value }))
    .sort((a, b) => {
      const byValue = keep.mode === 'highest' ? b.value - a.value : a.value - b.value
      // Break ties by original position so results are deterministic.
      return byValue !== 0 ? byValue : a.index - b.index
    })

  const keptIndexes = new Set(ordered.slice(0, keep.count).map((entry) => entry.index))
  values.forEach((die, index) => {
    die.kept = keptIndexes.has(index)
  })
}
