import { useCallback, useEffect, useReducer, useRef } from 'react';
import { Arena } from './components/Arena.tsx';
import { CommandForm } from './components/CommandForm.tsx';
import { GameOverOverlay } from './components/GameOverOverlay.tsx';
import { Hud } from './components/Hud.tsx';
import { ThreatList } from './components/ThreatList.tsx';
import { gameReducer } from './game/engine.ts';
import { loadInitialGameState, saveGameState } from './game/storage.ts';

export function App() {
  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    loadInitialGameState
  );

  const latestStateRef = useRef(state);
  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  // Сохранение при ключевых событиях (счёт, жизни, количество врагов)
  useEffect(() => {
    saveGameState(state);
  }, [state.score, state.lives, state.enemies.length, state.isGameOver]);

  // Игровой цикл с привязкой к deltaTime и защитой от переключения вкладок
  useEffect(() => {
    if (state.isGameOver) return;

    let animationFrameId = 0;
    let lastTime = performance.now();
    let saveAccumulator = 0;

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (!document.hidden) {
        dispatch({ type: 'TICK', dt });
        saveAccumulator += dt;

        if (saveAccumulator >= 0.5) {
          saveAccumulator = 0;
          saveGameState(latestStateRef.current);
        }
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [state.isGameOver]);

  const handleSubmitWord = useCallback((rawInput: string) => {
    dispatch({ type: 'SUBMIT_WORD', rawInput });
  }, []);

  const handleRemoveEnemy = useCallback((id: number) => {
    dispatch({ type: 'REMOVE_ENEMY', id });
  }, []);

  const handleRestart = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  return (
    <div id="app">
      <Hud score={state.score} lives={state.lives} onRestart={handleRestart} />

      <main className="workspace">
        <section className="arena-wrapper">
          <Arena enemies={state.enemies} />
          <GameOverOverlay
            isVisible={state.isGameOver}
            finalScore={state.score}
            onRestart={handleRestart}
          />
          <CommandForm
            disabled={state.isGameOver}
            onSubmitWord={handleSubmitWord}
          />
        </section>

        <ThreatList
          enemies={state.enemies}
          disabled={state.isGameOver}
          onRemoveEnemy={handleRemoveEnemy}
        />
      </main>
    </div>
  );
}
