import { z } from 'zod';
import { createInitialState, spawnEnemy } from './engine.ts';
import type { GameState } from './types.ts';

const STORAGE_KEY = 'core_defender_save_v2';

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

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Игнорируем ошибки переполнения квоты хранилища
  }
}

export function loadInitialGameState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return spawnEnemy(createInitialState());
    }

    const parsedJson: unknown = JSON.parse(raw);
    const result = GameStateSchema.safeParse(parsedJson);

    if (!result.success) {
      localStorage.removeItem(STORAGE_KEY);
      return spawnEnemy(createInitialState());
    }

    const loaded: GameState = result.data;
    if (loaded.enemies.length === 0 && !loaded.isGameOver) {
      return spawnEnemy(loaded);
    }

    return loaded;
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Игнорируем
    }
    return spawnEnemy(createInitialState());
  }
}
