<script setup lang="ts">
import { ref, watch } from 'vue'
import { DiceError } from '../lib/dice'
import { useRollStore } from '../stores/rolls'

const store = useRollStore()

const expression = ref('')
const name = ref('')
const error = ref('')
const notice = ref('')

watch([expression, name], () => {
  error.value = ''
})

function add(): void {
  const value = expression.value.trim()
  if (!value) {
    error.value = '请输入要收藏的表达式'
    return
  }

  try {
    const { favorite, existed } = store.saveFavorite(value, name.value)
    if (existed) {
      notice.value = `「${favorite.name}」已在收藏中`
      return
    }
    notice.value = `已收藏「${favorite.name}」`
    expression.value = ''
    name.value = ''
  } catch (err) {
    notice.value = ''
    error.value = err instanceof DiceError ? err.message : '表达式有误，请检查后重试'
  }
}
</script>

<template>
  <section class="panel favorites">
    <h2 class="panel-title">收藏表达式</h2>

    <form class="fav-form" @submit.prevent="add">
      <input
        v-model="expression"
        type="text"
        placeholder="表达式，例如 1d20+5"
        aria-label="收藏的骰子表达式"
        autocomplete="off"
        spellcheck="false"
      />
      <div class="fav-row">
        <input
          v-model="name"
          type="text"
          maxlength="40"
          placeholder="名称（可选）"
          aria-label="收藏名称"
          autocomplete="off"
        />
        <button type="submit" class="btn">＋ 收藏</button>
      </div>
    </form>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="notice" class="notice" role="status">{{ notice }}</p>

    <ul v-if="store.favorites.length" class="fav-list">
      <li v-for="favorite in store.favorites" :key="favorite.id" class="fav-item">
        <div class="fav-info">
          <strong>{{ favorite.name }}</strong>
          <code>{{ favorite.expression }}</code>
        </div>
        <button
          type="button"
          class="icon-btn"
          :aria-label="`掷 ${favorite.name}`"
          title="掷骰"
          @click="store.roll(favorite.expression)"
        >
          ↻
        </button>
        <button
          type="button"
          class="icon-btn danger"
          :aria-label="`删除收藏 ${favorite.name}`"
          title="删除"
          @click="store.removeFavorite(favorite.id)"
        >
          ✕
        </button>
      </li>
    </ul>
    <p v-else class="empty-hint">把常用检定或伤害表达式收藏在这里。</p>
  </section>
</template>

<style scoped>
.fav-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.fav-form input {
  min-width: 0;
  width: 100%;
  padding: 9px 13px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.18);
  font-size: 13.5px;
  transition: border-color 0.16s ease;
}

.fav-form input:focus {
  border-color: var(--line-strong);
  outline: none;
}

.fav-row {
  display: flex;
  gap: 8px;
}

.fav-row input {
  flex: 1;
}

.fav-row .btn {
  flex-shrink: 0;
  padding: 8px 13px;
  font-size: 13px;
}

.notice {
  margin: 0 0 8px;
  color: #8fd0a5;
  font-size: 12.5px;
}

.fav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 260px;
  margin: 4px 0 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.fav-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 4px 6px 10px;
  border-radius: 10px;
  transition: background 0.15s ease;
}

.fav-item:hover {
  background: rgba(212, 162, 76, 0.06);
}

.fav-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: 1px;
}

.fav-info strong {
  overflow: hidden;
  font-size: 13.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fav-info code {
  color: var(--muted);
  font-family: var(--font-display);
  font-size: 12px;
  letter-spacing: 0.03em;
}
</style>
