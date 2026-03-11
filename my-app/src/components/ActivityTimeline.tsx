import { useRef, useEffect } from 'react';
import type { LogEntry, UserStats } from '../types';

interface ActivityTimelineProps {
  entries: LogEntry[];
  users: UserStats[];
}

export default function ActivityTimeline({ entries, users }: ActivityTimelineProps) {
  const colorMap: Record<string, string> = {};
  for (const u of users) {
    colorMap[u.user] = u.color;
  }

  const sorted = [...entries].sort((a, b) => b.timestamp - a.timestamp);
  const recent = sorted.slice(0, 50);
  const newestId = recent[0]?.id;

  // Group by date for separators
  const groups: { date: string; entries: LogEntry[] }[] = [];
  for (const entry of recent) {
    const last = groups[groups.length - 1];
    if (!last || last.date !== entry.date) {
      groups.push({ date: entry.date, entries: [entry] });
    } else {
      last.entries.push(entry);
    }
  }

  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top on new entries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [newestId]);

  return (
    <div className="timeline-wrap" ref={scrollRef}>
      {groups.map((group) => (
        <div key={group.date} className="timeline-group">
          <div className="timeline-date-sep">
            <span className="sep-line" />
            <span className="sep-date">📅 {group.date}</span>
            <span className="sep-line" />
          </div>
          {group.entries.map((entry, idx) => {
            const color = colorMap[entry.user] ?? '#8b949e';
            const isNew = idx === 0 && entry.id === newestId;
            return (
              <div
                key={entry.id}
                className={`timeline-entry ${isNew ? 'timeline-entry--new' : ''}`}
              >
                <div className="tl-dot-wrap">
                  <span
                    className="tl-dot"
                    style={{ background: color }}
                  />
                  <span
                    className="tl-line"
                    style={{ background: color }}
                  />
                </div>
                <div className="tl-content">
                  <span
                    className={`tl-status-icon ${entry.status === 'online' ? 'icon-online' : 'icon-offline'}`}
                  >
                    {entry.status === 'online' ? '🟢' : '🔴'}
                  </span>
                  <span className="tl-user" style={{ color }}>
                    {entry.user}
                  </span>
                  <span className="tl-action">
                    {entry.status === 'online' ? 'появился в сети' : 'вышел из сети'}
                  </span>
                </div>
                <div className="tl-time">
                  <span className="tl-time-str">{entry.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
