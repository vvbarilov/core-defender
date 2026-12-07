interface GameOverOverlayProps {
  isVisible: boolean;
  finalScore: number;
  onRestart: () => void;
}

export function GameOverOverlay({
  isVisible,
  finalScore,
  onRestart,
}: GameOverOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="overlay">
      <h2>Система взломана</h2>
      <p>
        Финальный счёт: <span>{finalScore}</span>
      </p>
      <button type="button" onClick={onRestart}>
        Начать заново
      </button>
    </div>
  );
}
