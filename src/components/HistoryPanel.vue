<script setup lang="ts">
import { modeLabel, type RollResult } from '../lib/dice'
import { useRollStore } from '../stores/rolls'

const emit = defineEmits<{ select: [result: RollResult] }>()
const store = useRollStore()

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp
  if (diff < 60_000) return '刚刚'

  const minutes = Math.floor(diff / 60_000)
  if (minutes < 60) return `${minutes} 分钟前`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时前`

  return new Date(timestamp).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

function clearHistory(): void {
  if (store.history.length === 0) return
  if (window.confirm('确定清空所有历史记录吗？此操作不可撤销。')) {
    store.clearHistory()
  }
}
</script>

<template>
  <section class="panel history">
    <header class="panel-head">
      <h2 class="panel-title">
        历史记录
        <span v-if="store.history.length" class="count">{{ store.history.length }}</span>
      </h2>
      <button
        v-if="store.history.length"
        type="button"
        class="btn btn-ghost"
        @click="clearHistory"
      >
        清空
      </button>
    </header>

    <ol v-if="store.history.length" class="history-list">
      <li v-for="item in store.history" :key="item.id">
        <div class="history-row">
          <button
            type="button"
            class="row-main"
            :title="`查看 ${item.expression} 的结果`"
            @click="emit('select', item)"
          >
            <span class="row-expression">{{ item.expression }}</span>
            <span v-if="modeLabel(item.mode)" class="row-mode" :class="item.mode">
              {{ modeLabel(item.mode) }}
            </span>
            <span class="row-meta">{{ timeAgo(item.createdAt) }}</span>
            <span class="row-total">{{ item.total }}</span>
          </button>
          <button
            type="button"
            class="icon-btn"
            :aria-label="`再次掷 ${item.expression}`"
            title="再掷一次"
            @click="store.roll(item.expression, item.mode)"
          >
            ↻
          </button>
        </div>
      </li>
    </ol>

    <p v-else class="empty-hint">还没有掷骰记录，去掷一颗吧。</p>
  </section>
</template>

<style scoped>
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.panel-title {
  margin: 0;
}

.count {
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(212, 162, 76, 0.12);
  color: var(--gold);
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 410px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.history-row {
  display: flex;
  align-items: center;
  gap: 4px;
  border-radius: 10px;
  transition: background 0.15s ease;
}

.history-row:hover {
  background: rgba(212, 162, 76, 0.06);
}

.row-main {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 9px 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  text-align: left;
}

.row-expression {
  overflow: hidden;
  font-family: var(--font-display);
  font-size: 14.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-mode {
  flex-shrink: 0;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10px;
  letter-spacing: 0.08em;
}

.row-mode.advantage {
  background: rgba(90, 168, 119, 0.12);
  color: #8fd0a5;
}

.row-mode.disadvantage {
  background: rgba(179, 57, 47, 0.12);
  color: #d98b82;
}

.row-meta {
  flex-shrink: 0;
  margin-left: auto;
  color: var(--muted);
  font-size: 11px;
  white-space: nowrap;
}

.row-total {
  min-width: 34px;
  flex-shrink: 0;
  color: var(--gold-bright);
  font-family: var(--font-display);
  font-size: 20px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
