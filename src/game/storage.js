import { z } from 'zod';
import { createInitialState } from './engine.js';

const STORAGE_KEY = 'core_defender_save_v1';

const EnemySchema = z.object({
  id: z.number().int().positive(),
  word: z.string().min(1),
  x: z.number().min(0).max(100),
  y: z.number().min(0),
  speed: z.number().positive(),
});

const GameStateSchema = z.object({
  score: z.number().int().nonnegative(),
  lives: z.number().int().nonnegative(),
  enemies: z.array(EnemySchema),
  spawnTimer: z.number().nonnegative(),
  nextId: z.number().int().positive(),
  isGameOver: z.boolean(),
});

export function saveGameState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Игнорируем ошибки переполнения квоты хранилища
  }
}

export function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsedJson = JSON.parse(raw);
    const result = GameStateSchema.safeParse(parsedJson);

    if (!result.success) {
      localStorage.removeItem(STORAGE_KEY);
      return createInitialState();
    }

    return result.data;
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Игнорируем
    }
    return createInitialState();
  }
}
