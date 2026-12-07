export interface Enemy {
  readonly id: number;
  readonly word: string;
  readonly x: number;
  readonly y: number;
  readonly speed: number;
}

export interface GameState {
  readonly score: number;
  readonly lives: number;
  readonly enemies: readonly Enemy[];
  readonly spawnTimer: number;
  readonly nextId: number;
  readonly isGameOver: boolean;
}

export type GameAction =
  | { type: 'TICK'; dt: number; randomFn?: () => number }
  | { type: 'SUBMIT_WORD'; rawInput: string }
  | { type: 'REMOVE_ENEMY'; id: number }
  | { type: 'RESET'; randomFn?: () => number };
