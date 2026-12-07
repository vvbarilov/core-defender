import type { Enemy } from '../game/types.ts';

interface ArenaProps {
  enemies: readonly Enemy[];
}

export function Arena({ enemies }: ArenaProps) {
  return (
    <div className="arena">
      {enemies.map((enemy) => (
        <div
          key={enemy.id}
          className="enemy"
          style={{
            left: `${enemy.x}%`,
            top: `${enemy.y}px`,
          }}
        >
          {enemy.word}
        </div>
      ))}
    </div>
  );
}
