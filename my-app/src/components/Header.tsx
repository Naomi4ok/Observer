import { useEffect, useState } from 'react';

interface HeaderProps {
  isLive: boolean;
}

export default function Header({ isLive }: HeaderProps) {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeStr = `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`;
  const dateStr = time.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="header">
      <div className="header-brand">
        <h1 className="header-title">Observer</h1>
        <span className="header-subtitle">Telegram Online Monitor</span>
      </div>
      <div className="header-right">
        <div className="header-datetime">
          <span className="header-time">{timeStr}</span>
          <span className="header-date">{dateStr}</span>
        </div>
        {isLive && (
          <div className="live-badge">
            <span className="live-dot" />
            LIVE
          </div>
        )}
      </div>
    </header>
  );
}
