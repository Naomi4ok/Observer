import { useState, useEffect, useCallback } from 'react';
import type { UserStats, LogEntry, UserStatus } from '../types';
import { buildInitialStats, USER_COLORS, USERS } from '../data/mockData';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatDate(d: Date): string {
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function formatTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

let _liveId = 0;
function liveId(): string {
  return `live-${++_liveId}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useMonitorData() {
  const [users, setUsers] = useState<UserStats[]>(() => buildInitialStats());
  const [isLive] = useState(true);

  const allEntries: LogEntry[] = users.flatMap((u) => u.entries);

  const flipStatus = useCallback(() => {
    const now = Date.now();
    const nowDate = new Date(now);
    const dateStr = formatDate(nowDate);
    const timeStr = formatTime(nowDate);

    // Pick 1-2 random users to toggle
    const shuffled = [...USERS].sort(() => Math.random() - 0.5);
    const count = Math.random() > 0.5 ? 2 : 1;
    const toToggle = shuffled.slice(0, count);

    setUsers((prev) =>
      prev.map((u) => {
        if (!toToggle.includes(u.user)) return u;

        const newStatus: UserStatus =
          u.currentStatus === 'online' ? 'offline' : 'online';

        const newEntry: LogEntry = {
          id: liveId(),
          user: u.user,
          status: newStatus,
          date: dateStr,
          time: timeStr,
          timestamp: now,
        };

        const newEntries = [...u.entries, newEntry];
        const colorIdx = USERS.indexOf(u.user);
        const color = USER_COLORS[colorIdx] ?? u.color;

        // Recompute stats inline
        const todayStr = dateStr;
        let totalOnlineMinutes = 0;
        let totalSessions = 0;
        let todayOnlineMinutes = 0;
        let lastSeen = u.lastSeen;
        let pendingOnlineTs: number | null = null;
        let pendingOnlineDate = '';

        const sorted = [...newEntries].sort((a, b) => a.timestamp - b.timestamp);

        for (const entry of sorted) {
          if (entry.status === 'online') {
            pendingOnlineTs = entry.timestamp;
            pendingOnlineDate = entry.date;
          } else if (entry.status === 'offline' && pendingOnlineTs !== null) {
            const mins = Math.round((entry.timestamp - pendingOnlineTs) / 60_000);
            totalOnlineMinutes += mins;
            totalSessions += 1;
            if (pendingOnlineDate === todayStr || entry.date === todayStr) {
              todayOnlineMinutes += mins;
            }
            lastSeen = `${entry.time} ${entry.date}`;
            pendingOnlineTs = null;
          }
        }

        if (newStatus === 'online') {
          lastSeen = 'сейчас';
        }

        const avgSessionMinutes =
          totalSessions > 0 ? Math.round(totalOnlineMinutes / totalSessions) : 0;

        return {
          ...u,
          color,
          currentStatus: newStatus,
          lastSeen,
          totalOnlineMinutes,
          totalSessions,
          avgSessionMinutes,
          todayOnlineMinutes,
          entries: sorted,
        };
      })
    );
  }, []);

  useEffect(() => {
    const interval = setInterval(flipStatus, 15_000);
    return () => clearInterval(interval);
  }, [flipStatus]);

  return { users, allEntries, isLive };
}
