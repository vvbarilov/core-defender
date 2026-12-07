import './style.css';
import {
  createInitialState,
  removeEnemyById,
  spawnEnemy,
  submitWord,
  tick,
} from './game/engine.js';
import { loadGameState, saveGameState } from './game/storage.js';

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const arenaEl = document.getElementById('arena');
const threatListEl = document.getElementById('threat-list');
const formEl = document.getElementById('command-form');
const inputEl = document.getElementById('word-input');
const restartBtn = document.getElementById('restart-btn');
const overlayEl = document.getElementById('game-over');
const finalScoreEl = document.getElementById('final-score');
const overlayRestartBtn = document.getElementById('overlay-restart-btn');

let state = loadGameState();
if (state.enemies.length === 0 && !state.isGameOver) {
  state = spawnEnemy(state);
}

let lastThreatSignature = '';

function render(currentState) {
  scoreEl.textContent = String(currentState.score);
  livesEl.textContent = String(currentState.lives);

  arenaEl.replaceChildren(
    ...currentState.enemies.map((enemy) => {
      const el = document.createElement('div');
      el.className = 'enemy';
      el.textContent = enemy.word;
      el.style.left = `${enemy.x}%`;
      el.style.top = `${enemy.y}px`;
      return el;
    })
  );

  const threatSignature = currentState.enemies
    .map((e) => `${e.id}:${e.word}`)
    .join('|');

  if (threatSignature !== lastThreatSignature) {
    lastThreatSignature = threatSignature;
    threatListEl.replaceChildren(
      ...currentState.enemies.map((enemy) => {
        const li = document.createElement('li');
        li.dataset.id = String(enemy.id);

        const wordSpan = document.createElement('span');
        wordSpan.textContent = enemy.word;

        const badge = document.createElement('small');
        badge.textContent = '×';

        li.append(wordSpan, badge);
        return li;
      })
    );
  }

  if (currentState.isGameOver) {
    finalScoreEl.textContent = String(currentState.score);
    overlayEl.classList.remove('hidden');
  } else {
    overlayEl.classList.add('hidden');
  }
}

function resetGame() {
  state = spawnEnemy(createInitialState());
  inputEl.value = '';
  inputEl.focus();
  saveGameState(state);
  render(state);
}

// Обработчики событий изменяют только state, не трогая DOM
formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  state = submitWord(state, inputEl.value);
  inputEl.value = '';
  saveGameState(state);
});

threatListEl.addEventListener('click', (event) => {
  const item = event.target.closest('li');
  if (!item) return;

  const id = Number(item.dataset.id);
  state = removeEnemyById(state, id);
  saveGameState(state);
});

restartBtn.addEventListener('click', resetGame);
overlayRestartBtn.addEventListener('click', resetGame);

let lastTime = performance.now();
let saveAccumulator = 0;

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    lastTime = performance.now();
  }
});

function gameLoop(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  if (!document.hidden && !state.isGameOver) {
    state = tick(state, dt);
    saveAccumulator += dt;

    if (saveAccumulator >= 0.5) {
      saveAccumulator = 0;
      saveGameState(state);
    }
  }

  render(state);
  requestAnimationFrame(gameLoop);
}

render(state);
requestAnimationFrame(gameLoop);
