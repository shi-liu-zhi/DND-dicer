import { defineStore } from 'pinia'
import {
  createId,
  parseExpression,
  rollExpression,
  type RollMode,
  type RollResult,
} from '../lib/dice'

export interface FavoriteRoll {
  id: string
  name: string
  expression: string
  createdAt: number
}

interface SaveFavoriteResult {
  favorite: FavoriteRoll
  existed: boolean
}

const HISTORY_LIMIT = 60
export const FAVORITE_NAME_LIMIT = 40

export const useRollStore = defineStore('rolls', {
  state: () => ({
    history: [] as RollResult[],
    favorites: [] as FavoriteRoll[],
    totalRolls: 0,
    totalDice: 0,
  }),

  getters: {
    latest: (state): RollResult | null => state.history[0] ?? null,
  },

  actions: {
    roll(expression: string, mode: RollMode = 'normal'): RollResult {
      const result = rollExpression(expression, { mode })

      this.history.unshift(result)
      if (this.history.length > HISTORY_LIMIT) {
        this.history.length = HISTORY_LIMIT
      }
      this.totalRolls += 1
      this.totalDice += result.groups.reduce((count, group) => count + group.values.length, 0)

      return result
    },

    clearHistory(): void {
      this.history = []
    },

    saveFavorite(expression: string, name?: string): SaveFavoriteResult {
      const normalized = parseExpression(expression).normalized
      const existing = this.favorites.find((favorite) => favorite.expression === normalized)
      if (existing) {
        return { favorite: existing, existed: true }
      }

      const favorite: FavoriteRoll = {
        id: createId(),
        name: (name?.trim() || normalized).slice(0, FAVORITE_NAME_LIMIT),
        expression: normalized,
        createdAt: Date.now(),
      }
      this.favorites.unshift(favorite)
      return { favorite, existed: false }
    },

    removeFavorite(id: string): void {
      this.favorites = this.favorites.filter((favorite) => favorite.id !== id)
    },
  },
})
