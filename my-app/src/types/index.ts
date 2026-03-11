export type UserStatus = 'online' | 'offline' | 'unknown';

export interface LogEntry {
  id: string;
  user: string;
  status: UserStatus;
  date: string;       // 'DD.MM.YYYY'
  time: string;       // 'HH:MM:SS'
  timestamp: number;  // unix ms
}

export interface UserStats {
  user: string;
  displayName: string;
  currentStatus: UserStatus;
  lastSeen: string;
  totalOnlineMinutes: number;
  totalSessions: number;
  avgSessionMinutes: number;
  todayOnlineMinutes: number;
  color: string;
  entries: LogEntry[];
}

export interface HeatmapCell {
  hour: number;
  day: number;   // 0=пн, 6=вс
  value: number; // 0..1
}
