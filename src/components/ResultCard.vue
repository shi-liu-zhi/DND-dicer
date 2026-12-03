<script setup lang="ts">
import { computed } from 'vue'
import {
  describeGroup,
  formatModifier,
  modeLabel,
  type RollMode,
  type RollResult,
} from '../lib/dice'

const props = defineProps<{
  result: RollResult | null
  animationKey: number
}>()

const emit = defineEmits<{
  reroll: [expression: string, mode: RollMode]
  favorite: [expression: string]
}>()

const result = computed(() => props.result)
const badge = computed(() => (result.value ? modeLabel(result.value.mode) : null))

const soleD20 = computed(() => {
  const current = result.value
  if (!current || current.groups.length !== 1) return null
  const group = current.groups[0]
  return group.sides === 20 ? group : null
})

const isCrit = computed(
  () => soleD20.value !== null && soleD20.value.values.some((die) => die.kept && die.value === 20),
)

const isFumble = computed(
  () => soleD20.value !== null && soleD20.value.values.some((die) => die.kept && die.value === 1),
)

const rolledAt = computed(() => {
  if (!result.value) return ''
  return new Date(result.value.createdAt).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  })
})
</script>

<template>
  <section class="result-card panel" :class="result?.mode">
    <div v-if="!result" class="empty">
      <div class="empty-die" aria-hidden="true">20</div>
      <strong>掷出你的第一颗骰子</strong>
      <span>选择骰型，或输入表达式如 2d6+3</span>
    </div>

    <template v-else>
      <header class="result-head">
        <div>
          <span class="eyebrow">最新结果</span>
          <h2 class="expression">{{ result.expression }}</h2>
        </div>
        <span v-if="badge" class="mode-badge" :class="result.mode">{{ badge }}</span>
      </header>

      <div :key="animationKey" class="total-wrap">
        <span class="total" :class="{ crit: isCrit, fumble: isFumble }">{{ result.total }}</span>
        <span class="total-label">总计</span>
        <span v-if="isCrit" class="crit-note">大成功！</span>
        <span v-else-if="isFumble" class="crit-note fumble">大失败…</span>
      </div>

      <div class="breakdown">
        <div v-for="(group, groupIndex) in result.groups" :key="groupIndex" class="group">
          <span class="group-label">{{ describeGroup(group) }}</span>
          <div class="dice-list">
            <span
              v-for="(die, dieIndex) in group.values"
              :key="dieIndex"
              class="die-chip"
              :class="{ dropped: !die.kept, crit: die.kept && die.sides === 20 && die.value === 20 }"
              :style="{ animationDelay: `${dieIndex * 35}ms` }"
            >
              {{ die.value }}
            </span>
          </div>
        </div>

        <div v-if="result.modifier !== 0" class="group">
          <span class="group-label">调整值</span>
          <div class="dice-list">
            <span class="die-chip mod-chip">{{ formatModifier(result.modifier) }}</span>
          </div>
        </div>
      </div>

      <footer class="result-foot">
        <button type="button" class="btn" @click="emit('reroll', result.expression, result.mode)">
          再掷一次
        </button>
        <button type="button" class="btn btn-ghost" @click="emit('favorite', result.expression)">
          ☆ 收藏
        </button>
        <time :datetime="new Date(result.createdAt).toISOString()">{{ rolledAt }}</time>
      </footer>
    </template>
  </section>
</template>

<style scoped>
.result-card {
  overflow: hidden;
  padding: 26px;
}

.result-card::after {
  content: "";
  position: absolute;
  right: -50px;
  bottom: -70px;
  width: 230px;
  height: 230px;
  pointer-events: none;
  background: radial-gradient(circle, rgba(212, 162, 76, 0.13), transparent 66%);
}

.result-card.advantage {
  border-color: rgba(90, 168, 119, 0.34);
}

.result-card.disadvantage {
  border-color: rgba(179, 57, 47, 0.34);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 340px;
  text-align: center;
  color: var(--muted);
}

.empty-die {
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  margin-bottom: 10px;
  clip-path: polygon(50% 0, 94% 25%, 94% 75%, 50% 100%, 6% 75%, 6% 25%);
  border: 1px solid rgba(212, 162, 76, 0.3);
  background: rgba(212, 162, 76, 0.06);
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 28px;
}

.empty strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.empty span {
  font-size: 13px;
}

.result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.expression {
  margin: 4px 0 0;
  font-family: var(--font-display);
  font-size: clamp(22px, 3vw, 28px);
  font-weight: 600;
  letter-spacing: 0.04em;
  word-break: break-all;
}

.mode-badge {
  flex-shrink: 0;
  padding: 5px 11px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 11.5px;
  letter-spacing: 0.12em;
}

.mode-badge.advantage {
  border-color: rgba(90, 168, 119, 0.42);
  background: rgba(90, 168, 119, 0.1);
  color: #8fd0a5;
}

.mode-badge.disadvantage {
  border-color: rgba(179, 57, 47, 0.46);
  background: rgba(179, 57, 47, 0.1);
  color: #d98b82;
}

.total-wrap {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  margin: 16px 0 20px;
  animation: total-pop 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}

.total {
  font-family: var(--font-display);
  font-size: clamp(58px, 9vw, 78px);
  font-weight: 700;
  line-height: 0.9;
  color: var(--gold-bright);
  text-shadow: 0 0 32px rgba(212, 162, 76, 0.25);
  font-variant-numeric: tabular-nums;
}

.total.crit {
  color: #ffe19a;
  text-shadow: 0 0 38px rgba(240, 198, 116, 0.6);
}

.total.fumble {
  color: #d97266;
  text-shadow: 0 0 32px rgba(179, 57, 47, 0.45);
}

.total-label {
  padding-bottom: 11px;
  font-size: 11.5px;
  letter-spacing: 0.24em;
  color: var(--muted);
}

.crit-note {
  align-self: center;
  padding: 4px 10px;
  border: 1px solid rgba(240, 198, 116, 0.42);
  border-radius: 999px;
  background: rgba(240, 198, 116, 0.1);
  color: var(--gold-bright);
  font-size: 12px;
  letter-spacing: 0.08em;
}

.crit-note.fumble {
  border-color: rgba(179, 57, 47, 0.45);
  background: rgba(179, 57, 47, 0.1);
  color: #d98b82;
}

.breakdown {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px dashed rgba(212, 162, 76, 0.16);
}

.group {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.group-label {
  min-width: 58px;
  padding-top: 8px;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--muted);
  white-space: nowrap;
}

.dice-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.die-chip {
  display: grid;
  place-items: center;
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  border: 1px solid rgba(212, 162, 76, 0.25);
  border-radius: 9px;
  background: rgba(212, 162, 76, 0.1);
  color: var(--gold-bright);
  font-size: 15px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  animation: chip-in 0.35s ease both;
}

.die-chip.crit {
  border-color: rgba(240, 198, 116, 0.8);
  background: rgba(240, 198, 116, 0.26);
  box-shadow: 0 0 16px rgba(240, 198, 116, 0.28);
}

.die-chip.dropped {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.03);
  color: var(--muted);
  text-decoration: line-through;
}

.mod-chip {
  color: #96d5ac;
  border-color: rgba(90, 168, 119, 0.32);
  background: rgba(90, 168, 119, 0.12);
}

.result-foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 22px;
}

.result-foot time {
  margin-left: auto;
  font-size: 12px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

@keyframes total-pop {
  from {
    opacity: 0;
    transform: scale(0.86) translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes chip-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.9);
  }
  70% {
    opacity: 1;
  }
  to {
    transform: none;
  }
}

@media (max-width: 480px) {
  .result-card {
    padding: 20px;
  }

  .group {
    flex-direction: column;
    gap: 6px;
  }

  .group-label {
    padding-top: 0;
  }
}
</style>
