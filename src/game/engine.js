export const WORDS = [
  'socket',
  'kernel',
  'buffer',
  'daemon',
  'packet',
  'proxy',
  'cipher',
  'mutex',
  'thread',
  'vector',
  'module',
  'stream',
  'binary',
  'syntax',
  'docker',
];

export const ARENA_HEIGHT = 460;
export const BASE_SPEED = 55;
export const SPAWN_INTERVAL = 2.0;

export function createInitialState() {
  return {
    score: 0,
    lives: 3,
    enemies: [],
    spawnTimer: 0,
    nextId: 1,
    isGameOver: false,
  };
}

export function spawnEnemy(state, randomFn = Math.random) {
  if (state.isGameOver) return state;

  const wordIndex = Math.floor(randomFn() * WORDS.length);
  const word = WORDS[wordIndex];
  const x = Math.round(15 + randomFn() * 70);
  const speed = BASE_SPEED + Math.min(state.score * 0.4, 90);

  const enemy = {
    id: state.nextId,
    word,
    x,
    y: 0,
    speed,
  };

  return {
    ...state,
    enemies: [...state.enemies, enemy],
    nextId: state.nextId + 1,
  };
}

export function submitWord(state, rawInput) {
  if (state.isGameOver) return state;

  const targetWord = rawInput.trim().toLowerCase();
  if (!targetWord) return state;

  let targetIndex = -1;
  let maxY = -Infinity;

  state.enemies.forEach((enemy, index) => {
    if (enemy.word === targetWord && enemy.y > maxY) {
      maxY = enemy.y;
      targetIndex = index;
    }
  });

  if (targetIndex === -1) return state;

  const updatedEnemies = state.enemies.filter((_, idx) => idx !== targetIndex);

  return {
    ...state,
    score: state.score + 10,
    enemies: updatedEnemies,
  };
}

export function removeEnemyById(state, id) {
  if (state.isGameOver) return state;

  const exists = state.enemies.some((e) => e.id === id);
  if (!exists) return state;

  return {
    ...state,
    score: Math.max(0, state.score - 5),
    enemies: state.enemies.filter((e) => e.id !== id),
  };
}

export function tick(state, dt, randomFn = Math.random) {
  if (state.isGameOver) return state;

  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  let nextState = { ...state };

  nextState.spawnTimer += safeDt;
  if (nextState.spawnTimer >= SPAWN_INTERVAL) {
    nextState.spawnTimer -= SPAWN_INTERVAL;
    nextState = spawnEnemy(nextState, randomFn);
  }

  let livesLost = 0;
  const survivingEnemies = [];

  for (const enemy of nextState.enemies) {
    const nextY = enemy.y + enemy.speed * safeDt;
    if (nextY >= ARENA_HEIGHT) {
      livesLost += 1;
    } else {
      survivingEnemies.push({ ...enemy, y: nextY });
    }
  }

  const nextLives = Math.max(0, nextState.lives - livesLost);

  return {
    ...nextState,
    enemies: survivingEnemies,
    lives: nextLives,
    isGameOver: nextLives === 0,
  };
}
