import { memo } from 'react';

interface HudProps {
  score: number;
  lives: number;
  onRestart: () => void;
}

export const Hud = memo(function Hud({ score, lives, onRestart }: HudProps) {
  return (
    <header className="hud">
      <div>
        Счёт: <strong>{score}</strong>
      </div>
      <div>
        Жизни: <strong>{lives}</strong>
      </div>
      <button type="button" onClick={onRestart}>
        Заново
      </button>
    </header>
  );
});
