<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  DiceError,
  formatModifier,
  parseExpression,
  type RollMode,
} from '../lib/dice'

interface RollPayload {
  expression: string
  mode: RollMode
}

const emit = defineEmits<{ roll: [payload: RollPayload] }>()

const DICE = [4, 6, 8, 10, 12, 20, 100] as const
const DIE_NAMES: Record<number, string> = {
  4: '四面',
  6: '六面',
  8: '八面',
  10: '十面',
  12: '十二面',
  20: '二十面',
  100: '百分',
}
const QUICK_ROLLS = [
  { label: '攻击检定', expression: '1d20' },
  { label: '属性生成', expression: '4d6kh3' },
  { label: '火球术', expression: '8d6' },
  { label: '巨剑伤害', expression: '2d6+3' },
  { label: '百分骰', expression: '1d100' },
]

const sides = ref(20)
const count = ref(1)
const modifier = ref(0)
const mode = ref<RollMode>('normal')
const custom = ref('')
const error = ref('')

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

const safeCount = computed(() => clamp(Math.round(Number(count.value)) || 1, 1, 100))
const safeModifier = computed(() => clamp(Math.round(Number(modifier.value)) || 0, -99, 99))
const advantageAllowed = computed(() => sides.value === 20 && safeCount.value === 1)

watch(advantageAllowed, (allowed) => {
  if (!allowed && mode.value !== 'normal') {
    mode.value = 'normal'
  }
})

watch(custom, () => {
  error.value = ''
})

const expression = computed(() => {
  const mod = formatModifier(safeModifier.value)
  if (mode.value === 'advantage') return `2d20kh1${mod}`
  if (mode.value === 'disadvantage') return `2d20kl1${mod}`
  return `${safeCount.value}d${sides.value}${mod}`
})

function adjustCount(delta: number): void {
  count.value = clamp(safeCount.value + delta, 1, 100)
}

function adjustModifier(delta: number): void {
  modifier.value = clamp(safeModifier.value + delta, -99, 99)
}

function normalizeCount(): void {
  count.value = safeCount.value
}

function normalizeModifier(): void {
  modifier.value = safeModifier.value
}

function roll(): void {
  emit('roll', {
    expression: expression.value,
    mode: advantageAllowed.value ? mode.value : 'normal',
  })
}

function rollQuick(value: string): void {
  try {
    const parsed = parseExpression(value)
    error.value = ''
    emit('roll', { expression: parsed.normalized, mode: 'normal' })
  } catch (err) {
    error.value = err instanceof DiceError ? err.message : '表达式有误，请检查后重试'
  }
}

function submitCustom(): void {
  const value = custom.value.trim()
  if (!value) {
    error.value = '请输入骰子表达式，例如 2d6+3'
    return
  }

  try {
    const parsed = parseExpression(value)
    error.value = ''
    emit('roll', { expression: parsed.normalized, mode: 'normal' })
  } catch (err) {
    error.value = err instanceof DiceError ? err.message : '表达式有误，请检查后重试'
  }
}
</script>

<template>
  <section class="panel builder">
    <h2 class="panel-title">掷骰台</h2>

    <div class="block">
      <span class="field-label">选择骰子</span>
      <div class="dice-grid">
        <button
          v-for="die in DICE"
          :key="die"
          type="button"
          class="die-btn"
          :class="{ active: sides === die }"
          :aria-pressed="sides === die"
          @click="sides = die"
        >
          <span>d{{ die }}</span>
          <small>{{ DIE_NAMES[die] }}</small>
        </button>
      </div>
    </div>

    <div class="block">
      <span class="field-label">数量与调整</span>
      <div class="tuning">
        <div class="tune-field">
          <span class="tune-label">骰子数量</span>
          <div class="stepper">
            <button type="button" aria-label="减少骰子数量" @click="adjustCount(-1)">−</button>
            <input
              v-model.number="count"
              type="number"
              min="1"
              max="100"
              inputmode="numeric"
              aria-label="骰子数量"
              @blur="normalizeCount"
            />
            <button type="button" aria-label="增加骰子数量" @click="adjustCount(1)">＋</button>
          </div>
        </div>

        <div class="tune-field">
          <span class="tune-label">调整值</span>
          <div class="stepper">
            <button type="button" aria-label="减少调整值" @click="adjustModifier(-1)">−</button>
            <input
              v-model.number="modifier"
              type="number"
              min="-99"
              max="99"
              inputmode="numeric"
              aria-label="调整值"
              @blur="normalizeModifier"
            />
            <button type="button" aria-label="增加调整值" @click="adjustModifier(1)">＋</button>
          </div>
        </div>
      </div>
    </div>

    <div class="block">
      <span class="field-label">检定模式</span>
      <div class="segmented" role="group" aria-label="检定模式">
        <button
          type="button"
          :class="{ active: mode === 'normal' }"
          :aria-pressed="mode === 'normal'"
          @click="mode = 'normal'"
        >
          普通
        </button>
        <button
          type="button"
          :disabled="!advantageAllowed"
          :class="{ active: mode === 'advantage' }"
          :aria-pressed="mode === 'advantage'"
          @click="mode = 'advantage'"
        >
          优势
        </button>
        <button
          type="button"
          :disabled="!advantageAllowed"
          :class="{ active: mode === 'disadvantage' }"
          :aria-pressed="mode === 'disadvantage'"
          @click="mode = 'disadvantage'"
        >
          劣势
        </button>
      </div>
      <p class="hint">
        {{ advantageAllowed ? '优势 / 劣势会掷两颗 d20，并取高 / 取低。' : '优势与劣势仅适用于单颗 d20。' }}
      </p>
    </div>

    <div class="roll-preview">
      <span>本次掷骰</span>
      <strong>{{ expression }}</strong>
    </div>

    <button type="button" class="btn btn-primary roll-btn" @click="roll">掷骰</button>

    <div class="block">
      <span class="field-label">快捷掷骰</span>
      <div class="quick-row">
        <button
          v-for="quick in QUICK_ROLLS"
          :key="quick.expression"
          type="button"
          class="chip quick-chip"
          :title="quick.expression"
          @click="rollQuick(quick.expression)"
        >
          <span>{{ quick.label }}</span>
          <code>{{ quick.expression }}</code>
        </button>
      </div>
    </div>

    <form class="custom-form" @submit.prevent="submitCustom">
      <input
        v-model="custom"
        type="text"
        placeholder="自定义表达式：2d6+3、4d6kh3"
        aria-label="自定义骰子表达式"
        autocomplete="off"
        spellcheck="false"
      />
      <button type="submit" class="btn">掷</button>
    </form>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped>
.builder {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.field-label {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--muted);
}

.dice-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
  gap: 8px;
}

.die-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 11px 4px 9px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.035), rgba(0, 0, 0, 0.14));
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    background 0.16s ease,
    box-shadow 0.16s ease;
}

.die-btn span {
  font-family: var(--font-display);
  font-size: 20px;
  line-height: 1.1;
  letter-spacing: 0.01em;
}

.die-btn small {
  font-size: 9.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.die-btn:hover {
  transform: translateY(-2px);
  border-color: rgba(212, 162, 76, 0.42);
  background: rgba(212, 162, 76, 0.08);
}

.die-btn.active {
  border-color: var(--gold);
  background: linear-gradient(160deg, rgba(212, 162, 76, 0.22), rgba(212, 162, 76, 0.05));
  box-shadow:
    0 0 0 1px rgba(212, 162, 76, 0.32),
    0 10px 20px rgba(0, 0, 0, 0.28);
}

.die-btn.active span {
  color: var(--gold-bright);
}

.tuning {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.tune-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tune-label {
  font-size: 11.5px;
  color: var(--muted);
}

.stepper {
  display: flex;
  align-items: center;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: rgba(0, 0, 0, 0.16);
  transition: border-color 0.16s ease;
}

.stepper:focus-within {
  border-color: var(--line-strong);
}

.stepper button {
  width: 34px;
  height: 42px;
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 17px;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.stepper button:hover {
  background: rgba(212, 162, 76, 0.1);
  color: var(--gold-bright);
}

.stepper input {
  width: 100%;
  min-width: 0;
  height: 42px;
  padding: 0;
  border: none;
  background: transparent;
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  appearance: textfield;
  -moz-appearance: textfield;
}

.stepper input::-webkit-outer-spin-button,
.stepper input::-webkit-inner-spin-button {
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
}

.segmented {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
  padding: 5px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.2);
}

.segmented button {
  padding: 8px 4px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  transition:
    background 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;
}

.segmented button:hover:not(:disabled) {
  color: var(--ink);
}

.segmented button.active {
  background: rgba(212, 162, 76, 0.16);
  color: var(--gold-bright);
  box-shadow: inset 0 0 0 1px rgba(212, 162, 76, 0.3);
}

.segmented button:disabled {
  opacity: 0.34;
}

.hint {
  margin: 0;
  font-size: 11.5px;
  color: var(--muted);
}

.roll-preview {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border: 1px dashed rgba(212, 162, 76, 0.28);
  border-radius: 12px;
  background: rgba(212, 162, 76, 0.045);
}

.roll-preview span {
  font-size: 11.5px;
  letter-spacing: 0.12em;
  color: var(--muted);
}

.roll-preview strong {
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: 0.03em;
  color: var(--gold-bright);
}

.roll-btn {
  width: 100%;
  padding: 14px 16px;
  font-size: 16px;
  letter-spacing: 0.22em;
}

.quick-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.quick-chip code {
  font-family: var(--font-display);
  font-size: 11.5px;
  color: rgba(240, 198, 116, 0.72);
}

.custom-form {
  display: flex;
  gap: 8px;
}

.custom-form input {
  min-width: 0;
  flex: 1;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.18);
  font-size: 13.5px;
  transition: border-color 0.16s ease;
}

.custom-form input:focus {
  border-color: var(--line-strong);
  outline: none;
}

@media (max-width: 380px) {
  .tuning {
    grid-template-columns: 1fr;
  }
}
</style>
