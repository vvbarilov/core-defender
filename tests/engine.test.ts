import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    ARENA_HEIGHT,
    createInitialState,
    gameReducer,
    spawnEnemy,
    submitWord,
    tick,
} from '../src/game/engine.ts';
import type { GameState } from '../src/game/types.ts';

describe('Core Defender game rules (TypeScript)', () => {
    it('уничтожает врага и начисляет 10 очков при правильном вводе слова', () => {
        let state = createInitialState();
        state = spawnEnemy(state, () => 0);

        assert.equal(state.enemies.length, 1);
        assert.equal(state.enemies[0]?.word, 'socket');

        state = submitWord(state, '  SOCKET  ');

        assert.equal(state.enemies.length, 0);
        assert.equal(state.score, 10);
    });

    it('отнимает жизнь при достижении врагом нижней границы и завершает игру при 0 жизней', () => {
        let state: GameState = {
            ...createInitialState(),
            lives: 1,
            enemies: [{ id: 1, word: 'kernel', x: 50, y: ARENA_HEIGHT - 1, speed: 100 }],
        };

        state = tick(state, 0.05);

        assert.equal(state.enemies.length, 0);
        assert.equal(state.lives, 0);
        assert.equal(state.isGameOver, true);
    });

    it('ограничивает deltaTime при возврате на вкладку, предотвращая телепортацию врагов', () => {
        let state: GameState = {
            ...createInitialState(),
            enemies: [{ id: 1, word: 'buffer', x: 50, y: 0, speed: 100 }],
        };

        state = tick(state, 5.0);

        assert.equal(state.enemies[0]?.y, 10);
        assert.equal(state.lives, 3);
    });

    it('удаляет угрозу из списка по ID и списывает штрафные 5 очков через reducer', () => {
        const initial: GameState = {
            ...createInitialState(),
            score: 20,
            enemies: [{ id: 42, word: 'proxy', x: 30, y: 50, speed: 60 }],
        };

        const next = gameReducer(initial, { type: 'REMOVE_ENEMY', id: 42 });

        assert.equal(next.enemies.length, 0);
        assert.equal(next.score, 15);
    });
});