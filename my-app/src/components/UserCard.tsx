import type { UserStats } from '../types';

interface UserCardProps {
  stats: UserStats;
}

function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}ч ${m}м` : `${h}ч`;
}

export default function UserCard({ stats }: UserCardProps) {
  const isOnline = stats.currentStatus === 'online';
  const initial = stats.displayName[0]?.toUpperCase() ?? '?';

  return (
    <div className={`user-card ${isOnline ? 'user-card--online' : ''}`}>
      <div className="user-card-top">
        <div
          className="user-avatar"
          style={{ background: stats.color }}
        >
          {initial}
        </div>
        <div className="user-info">
          <div className="user-handle">@{stats.displayName}</div>
          <div className={`user-status-badge ${isOnline ? 'status-online' : 'status-offline'}`}>
            {isOnline ? (
              <>
                <span className="status-pulse" style={{ background: stats.color }} />
                <span className="status-dot online-dot" />
                ОНЛАЙН
              </>
            ) : (
              <>
                <span className="status-dot offline-dot" />
                ОФЛАЙН
              </>
            )}
          </div>
        </div>
      </div>

      <div className="user-stats-grid">
        <div className="stat-cell">
          <span className="stat-value">{stats.totalSessions}</span>
          <span className="stat-label">Всего сессий</span>
        </div>
        <div className="stat-cell">
          <span className="stat-value">{formatMinutes(stats.todayOnlineMinutes)}</span>
          <span className="stat-label">Онлайн сегодня</span>
        </div>
        <div className="stat-cell">
          <span className="stat-value">{formatMinutes(stats.avgSessionMinutes)}</span>
          <span className="stat-label">Средняя сессия</span>
        </div>
        <div className="stat-cell">
          <span className="stat-value">{formatMinutes(stats.totalOnlineMinutes)}</span>
          <span className="stat-label">Всего онлайн</span>
        </div>
      </div>

      <div className="user-last-seen">
        <span className="last-seen-label">Последняя активность:</span>
        <span className="last-seen-value">{stats.lastSeen}</span>
      </div>
    </div>
  );
}
