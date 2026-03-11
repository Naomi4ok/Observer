import React, { useState, useMemo } from 'react';
import type { UserStats, HeatmapCell } from '../types';

interface HeatmapChartProps {
  users: UserStats[];
}

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function buildHeatmap(users: UserStats[], selectedUser: string | 'all'): HeatmapCell[] {
  // grid[day][hour] = count
  const grid: number[][] = Array.from({ length: 7 }, () => new Array(24).fill(0));

  const targets =
    selectedUser === 'all' ? users : users.filter((u) => u.user === selectedUser);

  for (const u of targets) {
    for (const entry of u.entries) {
      if (entry.status !== 'online') continue;
      const d = new Date(entry.timestamp);
      const hour = d.getHours();
      // JS: 0=Sun → remap to 0=Mon
      const jsDay = d.getDay();
      const day = jsDay === 0 ? 6 : jsDay - 1;
      grid[day][hour] += 1;
    }
  }

  const max = Math.max(...grid.flat(), 1);

  const cells: HeatmapCell[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      cells.push({ day, hour, value: grid[day][hour] / max });
    }
  }
  return cells;
}

function valueToColor(value: number, baseColor: string): string {
  if (value === 0) return 'rgba(255,255,255,0.04)';
  // Parse hex color into RGB
  const r = parseInt(baseColor.slice(1, 3), 16);
  const g = parseInt(baseColor.slice(3, 5), 16);
  const b = parseInt(baseColor.slice(5, 7), 16);
  const alpha = 0.15 + value * 0.85;
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function HeatmapChart({ users }: HeatmapChartProps) {
  const [selectedUser, setSelectedUser] = useState<string>('all');

  const baseColor = useMemo(() => {
    if (selectedUser === 'all') return '#4472C4';
    return users.find((u) => u.user === selectedUser)?.color ?? '#4472C4';
  }, [selectedUser, users]);

  const cells = useMemo(
    () => buildHeatmap(users, selectedUser),
    [users, selectedUser]
  );

  // Build lookup: day × hour → value
  const lookup: Record<string, number> = {};
  for (const c of cells) {
    lookup[`${c.day}-${c.hour}`] = c.value;
  }

  return (
    <div className="heatmap-card">
      <div className="heatmap-header">
        <h3 className="heatmap-title">Тепловая карта активности</h3>
        <div className="heatmap-switcher">
          <button
            className={`hmap-btn ${selectedUser === 'all' ? 'hmap-btn--active' : ''}`}
            onClick={() => setSelectedUser('all')}
          >
            Все
          </button>
          {users.map((u) => (
            <button
              key={u.user}
              className={`hmap-btn ${selectedUser === u.user ? 'hmap-btn--active' : ''}`}
              style={selectedUser === u.user ? { borderColor: u.color, color: u.color } : {}}
              onClick={() => setSelectedUser(u.user)}
            >
              @{u.displayName}
            </button>
          ))}
        </div>
      </div>

      <div className="heatmap-grid-wrap">
        {/* Day headers */}
        <div className="hmap-corner" />
        {DAYS.map((d) => (
          <div key={d} className="hmap-day-label">
            {d}
          </div>
        ))}

        {/* Rows: hours */}
        {HOURS.map((h) => (
          <React.Fragment key={`row-${h}`}>
            <div className="hmap-hour-label">
              {String(h).padStart(2, '0')}
            </div>
            {DAYS.map((_, d) => {
              const val = lookup[`${d}-${h}`] ?? 0;
              return (
                <div
                  key={`${d}-${h}`}
                  className="hmap-cell"
                  title={`${DAYS[d]} ${String(h).padStart(2, '0')}:00 — интенсивность ${Math.round(val * 100)}%`}
                  style={{ background: valueToColor(val, baseColor) }}
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>

      <div className="heatmap-legend">
        <span className="legend-label">Мало</span>
        <div className="legend-gradient" style={{ background: `linear-gradient(to right, rgba(255,255,255,0.04), ${baseColor})` }} />
        <span className="legend-label">Много</span>
      </div>
    </div>
  );
}
