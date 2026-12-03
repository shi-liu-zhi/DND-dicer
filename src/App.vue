<script setup lang="ts">
import { ref, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import FavoritesPanel from './components/FavoritesPanel.vue'
import HistoryPanel from './components/HistoryPanel.vue'
import ResultCard from './components/ResultCard.vue'
import RollBuilder from './components/RollBuilder.vue'
import type { RollMode, RollResult } from './lib/dice'
import { useRollStore } from './stores/rolls'

const store = useRollStore()

const displayed = ref<RollResult | null>(store.history[0] ?? null)
const animationKey = ref(0)
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined

watch(
  () => store.history[0]?.id,
  () => {
    displayed.value = store.history[0] ?? null
    animationKey.value += 1
  },
)

function handleRoll(payload: { expression: string; mode: RollMode }): void {
  store.roll(payload.expression, payload.mode)
}

function handleSelect(result: RollResult): void {
  displayed.value = result
  animationKey.value += 1
}

function handleReroll(expression: string, mode: RollMode): void {
  store.roll(expression, mode)
}

function handleFavorite(expression: string): void {
  const { favorite, existed } = store.saveFavorite(expression)
  notify(existed ? `「${favorite.name}」已在收藏中` : `已收藏「${favorite.name}」`)
}

function notify(message: string): void {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2200)
}
</script>

<template>
  <div class="app-shell">
    <AppHeader />

    <main class="layout">
      <div class="column">
        <RollBuilder class="builder" @roll="handleRoll" />
        <FavoritesPanel class="favorites" />
      </div>

      <div class="column">
        <ResultCard
          class="result"
          :result="displayed"
          :animation-key="animationKey"
          @reroll="handleReroll"
          @favorite="handleFavorite"
        />
        <HistoryPanel class="history" @select="handleSelect" />
      </div>
    </main>

    <footer class="app-foot">
      数据自动保存在本机浏览器（localStorage）· 刷新页面不会丢失
    </footer>

    <transition name="toast">
      <div v-if="toast" class="toast" role="status">{{ toast }}</div>
    </transition>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  gap: 26px;
  max-width: 1180px;
  margin: 0 auto;
  padding: 32px 24px 40px;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 380px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.column {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

.app-foot {
  color: var(--muted);
  font-size: 12.5px;
  letter-spacing: 0.04em;
  text-align: center;
}

.toast {
  position: fixed;
  bottom: 32px;
  left: 50%;
  z-index: 50;
  padding: 10px 18px;
  transform: translateX(-50%);
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: rgba(30, 26, 23, 0.96);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
  color: var(--gold-bright);
  font-size: 13px;
  white-space: nowrap;
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}

@media (max-width: 920px) {
  .app-shell {
    padding: 24px 16px 32px;
  }

  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .column {
    display: contents;
  }

  .builder {
    order: 1;
  }

  .result {
    order: 2;
  }

  .history {
    order: 3;
  }

  .favorites {
    order: 4;
  }
}
</style>
