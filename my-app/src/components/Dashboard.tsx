import type { UserStats, LogEntry } from '../types';
import UserCard from './UserCard';
import StatsPanel from './StatsPanel';
import HeatmapChart from './HeatmapChart';

interface DashboardProps {
  users: UserStats[];
  allEntries: LogEntry[];
}

export default function Dashboard({ users }: DashboardProps) {
  return (
    <div className="dashboard">
      <StatsPanel users={users} />
      <div className="cards-row">
        {users.map((u) => (
          <UserCard key={u.user} stats={u} />
        ))}
      </div>
      <HeatmapChart users={users} />
    </div>
  );
}
