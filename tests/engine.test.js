import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ARENA_HEIGHT,
  createInitialState,
  removeEnemyById,
  spawnEnemy,
  submitWord,
  tick,
} from '../src/game/engine.js';

describe('Core Defender game rules', () => {
  it('уничтожает врага и начисляет 10 очков при правильном вводе слова', () => {
    let state = createInitialState();
    state = spawnEnemy(state, () => 0); // WORDS[0] === 'socket'

    assert.equal(state.enemies.length, 1);
    assert.equal(state.enemies[0].word, 'socket');

    state = submitWord(state, '  SOCKET  ');

    assert.equal(state.enemies.length, 0);
    assert.equal(state.score, 10);
  });

  it('отнимает жизнь при достижении врагом нижней границы и завершает игру при 0 жизней', () => {
    let state = {
      ...createInitialState(),
      lives: 1,
      enemies: [
        { id: 1, word: 'kernel', x: 50, y: ARENA_HEIGHT - 1, speed: 100 },
      ],
    };

    state = tick(state, 0.05);

    assert.equal(state.enemies.length, 0);
    assert.equal(state.lives, 0);
    assert.equal(state.isGameOver, true);
  });

  it('ограничивает deltaTime при возврате на вкладку, предотвращая телепортацию врагов', () => {
    let state = {
      ...createInitialState(),
      enemies: [{ id: 1, word: 'buffer', x: 50, y: 0, speed: 100 }],
    };

    // Имитируем возврат на вкладку спустя 5 секунд
    state = tick(state, 5.0);

    // За счёт clamp (0.1s) враг сдвинется только на 100 * 0.1 = 10px, а не на 500px
    assert.equal(state.enemies[0].y, 10);
    assert.equal(state.lives, 3);
  });

  it('удаляет угрозу из списка по ID и списывает штрафные 5 очков', () => {
    let state = {
      ...createInitialState(),
      score: 20,
      enemies: [{ id: 42, word: 'proxy', x: 30, y: 50, speed: 60 }],
    };

    state = removeEnemyById(state, 42);

    assert.equal(state.enemies.length, 0);
    assert.equal(state.score, 15);
  });
});
