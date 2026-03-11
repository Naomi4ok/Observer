import type { LogEntry, UserStats, UserStatus } from '../types';

export const USERS = ['@yasyapmnv', '@rosettagasai', '@diner06'];
export const USER_COLORS = ['#4472C4', '#70AD47', '#ED7D31'];

// Activity patterns: peak hours for each user
const ACTIVITY_PATTERNS: Record<string, number[]> = {
  '@yasyapmnv':    [8, 9, 10, 11, 12, 13, 14, 15], // morning
  '@rosettagasai': [18, 19, 20, 21, 22, 23],         // evening
  '@diner06':      [0, 1, 2, 22, 23],                // night
};

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatDate(d: Date): string {
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function formatTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

let _idCounter = 0;
function nextId(): string {
  return `entry-${++_idCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateMockEntries(user: string, days: number): LogEntry[] {
  const entries: LogEntry[] = [];
  const now = Date.now();
  const peakHours = ACTIVITY_PATTERNS[user] ?? [10, 11, 12];

  for (let d = days - 1; d >= 0; d--) {
    const dayStart = now - d * 86_400_000;
    // Each day: 2-6 sessions
    const sessionCount = randomBetween(2, 6);

    for (let s = 0; s < sessionCount; s++) {
      // Pick a peak hour with higher probability
      const usePeak = Math.random() > 0.3;
      const hour = usePeak
        ? peakHours[randomBetween(0, peakHours.length - 1)]
        : randomBetween(0, 23);

      const sessionStart =
        dayStart +
        hour * 3_600_000 +
        randomBetween(0, 59) * 60_000;

      // Online entry
      const onlineTs = sessionStart;
      const onlineDate = new Date(onlineTs);
      entries.push({
        id: nextId(),
        user,
        status: 'online',
        date: formatDate(onlineDate),
        time: formatTime(onlineDate),
        timestamp: onlineTs,
      });

      // Session duration: 5-90 minutes
      const duration = randomBetween(5, 90) * 60_000;
      const offlineTs = onlineTs + duration;
      const offlineDate = new Date(offlineTs);
      entries.push({
        id: nextId(),
        user,
        status: 'offline',
        date: formatDate(offlineDate),
        time: formatTime(offlineDate),
        timestamp: offlineTs,
      });
    }
  }

  // Sort chronologically
  entries.sort((a, b) => a.timestamp - b.timestamp);
  return entries;
}

export function computeUserStats(
  user: string,
  entries: LogEntry[],
  color: string
): UserStats {
  const now = Date.now();
  const todayStr = formatDate(new Date(now));

  let totalOnlineMinutes = 0;
  let totalSessions = 0;
  let todayOnlineMinutes = 0;
  let lastSeen = '—';
  let currentStatus: UserStatus = 'offline';

  // Walk through pairs online→offline
  const sorted = [...entries].sort((a, b) => a.timestamp - b.timestamp);
  let pendingOnline: LogEntry | null = null;

  for (const entry of sorted) {
    if (entry.status === 'online') {
      pendingOnline = entry;
    } else if (entry.status === 'offline' && pendingOnline) {
      const mins = Math.round((entry.timestamp - pendingOnline.timestamp) / 60_000);
      totalOnlineMinutes += mins;
      totalSessions += 1;

      if (pendingOnline.date === todayStr || entry.date === todayStr) {
        todayOnlineMinutes += mins;
      }

      lastSeen = `${entry.time} ${entry.date}`;
      pendingOnline = null;
    }
  }

  // If last entry is online → still online
  if (sorted.length > 0 && sorted[sorted.length - 1].status === 'online') {
    currentStatus = 'online';
    lastSeen = 'сейчас';
    const onlineEntry = sorted[sorted.length - 1];
    const mins = Math.round((now - onlineEntry.timestamp) / 60_000);
    totalOnlineMinutes += mins;
    // Only count toward today if the session started today
    if (onlineEntry.date === todayStr) {
      todayOnlineMinutes += mins;
    }
  }

  const avgSessionMinutes =
    totalSessions > 0 ? Math.round(totalOnlineMinutes / totalSessions) : 0;

  return {
    user,
    displayName: user.replace('@', ''),
    currentStatus,
    lastSeen,
    totalOnlineMinutes,
    totalSessions,
    avgSessionMinutes,
    todayOnlineMinutes,
    color,
    entries: sorted,
  };
}

export function buildInitialStats(): UserStats[] {
  return USERS.map((u, i) => {
    const entries = generateMockEntries(u, 7);
    return computeUserStats(u, entries, USER_COLORS[i]);
  });
}
