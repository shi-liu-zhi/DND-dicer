<script setup lang="ts">
import { useRollStore } from '../stores/rolls'

const store = useRollStore()
</script>

<template>
  <header class="app-header">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true">20</div>
      <div>
        <h1>DND Dicer</h1>
        <p>龙与地下城 · 跑团骰子</p>
      </div>
    </div>

    <dl class="stats">
      <div>
        <dt>总掷骰</dt>
        <dd>{{ store.totalRolls }}</dd>
      </div>
      <div>
        <dt>骰子数</dt>
        <dd>{{ store.totalDice }}</dd>
      </div>
    </dl>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 4px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 15px;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  clip-path: polygon(50% 0, 94% 25%, 94% 75%, 50% 100%, 6% 75%, 6% 25%);
  background: linear-gradient(145deg, var(--gold-bright), #b9822e);
  color: #1b1409;
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 8px 22px rgba(212, 162, 76, 0.28);
}

h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(24px, 3vw, 30px);
  font-weight: 700;
  letter-spacing: 0.03em;
  line-height: 1.1;
}

.brand p {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 12px;
  letter-spacing: 0.16em;
}

.stats {
  display: flex;
  gap: 12px;
  margin: 0;
}

.stats > div {
  min-width: 88px;
  padding: 9px 15px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: rgba(212, 162, 76, 0.05);
  text-align: right;
}

dt {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--muted);
}

dd {
  margin: 1px 0 0;
  font-family: var(--font-display);
  font-size: 22px;
  line-height: 1.2;
  color: var(--gold-bright);
}

@media (max-width: 520px) {
  .stats {
    width: 100%;
  }

  .stats > div {
    flex: 1;
  }
}
</style>
