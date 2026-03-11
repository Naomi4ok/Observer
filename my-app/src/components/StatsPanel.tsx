import type { UserStats } from '../types';

interface StatsPanelProps {
  users: UserStats[];
}

// Simulated monitor uptime matching the 7-day mock data window
const SIMULATED_UPTIME = '7д 0ч 0м';

function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}ч ${m}м` : `${h}ч`;
}

export default function StatsPanel({ users }: StatsPanelProps) {
  const onlineCount = users.filter((u) => u.currentStatus === 'online').length;
  const totalEvents = users.reduce((s, u) => s + u.entries.length, 0);

  const mostActive = [...users].sort(
    (a, b) => b.totalOnlineMinutes - a.totalOnlineMinutes
  )[0];

  const maxOnline = Math.max(...users.map((u) => u.totalOnlineMinutes), 1);

  return (
    <div className="stats-panel">
      <h3 className="stats-title">Общая статистика</h3>

      <div className="stats-kpi-row">
        <div className="kpi-card">
          <span className="kpi-value">
            <span style={{ color: onlineCount > 0 ? 'var(--online)' : 'var(--offline)' }}>
              {onlineCount}
            </span>
            <span className="kpi-denom"> / {users.length}</span>
          </span>
          <span className="kpi-label">Сейчас онлайн</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-value">{totalEvents}</span>
          <span className="kpi-label">Событий зафиксировано</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-value kpi-value--sm" style={{ color: mostActive?.color }}>
            @{mostActive?.displayName}
          </span>
          <span className="kpi-label">Самый активный</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-value">{SIMULATED_UPTIME}</span>
          <span className="kpi-label">Монитор работает</span>
        </div>
      </div>

      <div className="stats-bars">
        <h4 className="stats-bars-title">Сравнение онлайн-времени</h4>
        {users.map((u) => (
          <div key={u.user} className="bar-row">
            <span className="bar-user" style={{ color: u.color }}>
              @{u.displayName}
            </span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${Math.round((u.totalOnlineMinutes / maxOnline) * 100)}%`,
                  background: u.color,
                }}
              />
            </div>
            <span className="bar-value">{formatMinutes(u.totalOnlineMinutes)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
