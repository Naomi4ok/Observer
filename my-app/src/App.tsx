import { useState } from 'react';
import './App.css';
import { useMonitorData } from './hooks/useMonitorData';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ActivityTimeline from './components/ActivityTimeline';

type Tab = 'dashboard' | 'timeline';

function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const { users, allEntries, isLive } = useMonitorData();

  return (
    <div className="app">
      <Header isLive={isLive} />

      <nav className="tab-nav">
        <button
          className={`tab-btn ${tab === 'dashboard' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('dashboard')}
        >
          Дашборд
        </button>
        <button
          className={`tab-btn ${tab === 'timeline' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('timeline')}
        >
          Лента событий
        </button>
      </nav>

      <main className="main-content">
        {tab === 'dashboard' ? (
          <Dashboard users={users} allEntries={allEntries} />
        ) : (
          <ActivityTimeline entries={allEntries} users={users} />
        )}
      </main>
    </div>
  );
}

export default App;
