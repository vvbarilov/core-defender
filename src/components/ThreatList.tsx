import type { Enemy } from '../game/types.ts';

interface ThreatListProps {
  enemies: readonly Enemy[];
  disabled: boolean;
  onRemoveEnemy: (id: number) => void;
}

export function ThreatList({
  enemies,
  disabled,
  onRemoveEnemy,
}: ThreatListProps) {
  return (
    <aside className="sidebar">
      <h3>Активные угрозы</h3>
      <p className="hint">
        Кликните по элементу, чтобы удалить его вручную (-5 очков)
      </p>
      <ul className="threat-list">
        {enemies.map((enemy) => (
          <li
            key={enemy.id}
            onClick={() => {
              if (!disabled) onRemoveEnemy(enemy.id);
            }}
          >
            <span>{enemy.word}</span>
            <small>×</small>
          </li>
        ))}
      </ul>
    </aside>
  );
}
