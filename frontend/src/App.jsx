import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Download,
  Home,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Upload,
} from 'lucide-react';
import { INITIAL_PROBLEMS, INITIAL_SCHEDULE } from './data/a2zData';
import { addDaysISO, getTodayISO } from './utils/dateUtils';
import { api, getToken, setToken } from './api';
import LandingPage from './components/LandingPage';
import SheetView from './components/SheetView';
import ScheduleView from './components/ScheduleView';
import AuthModal from './components/AuthModal';

const STORAGE_KEYS = {
  theme: 'a2z_theme',
  user: 'a2z_user',
  schedule: 'a2z_schedule',
  problems: 'a2z_problems_v5',
  progress: 'a2z_progress',
  activity: 'a2z_activity',
};

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [tab, setTab] = useState('home'); // 'home' | 'sheet' | 'schedule'
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) || 'dark');
  const [user, setUser] = useState(() => readLS(STORAGE_KEYS.user, null));
  const [authOpen, setAuthOpen] = useState(false);

  const [schedule, setSchedule] = useState(() => readLS(STORAGE_KEYS.schedule, INITIAL_SCHEDULE));
  const [problems, setProblems] = useState(() => readLS(STORAGE_KEYS.problems, INITIAL_PROBLEMS));
  const [progress, setProgress] = useState(() => readLS(STORAGE_KEYS.progress, {}));
  const [activityMap, setActivityMap] = useState(() => readLS(STORAGE_KEYS.activity, {}));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.schedule, JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.problems, JSON.stringify(problems));
  }, [problems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activityMap));
  }, [activityMap]);

  useEffect(() => {
    if (!user || !getToken()) return;
    api
      .getState()
      .then((data) => {
        if (data.schedule?.length) setSchedule(data.schedule);
        if (data.progress) setProgress(data.progress);
        if (data.activityMap) setActivityMap(data.activityMap);
        if (data.customProblems?.length) {
          setProblems([...INITIAL_PROBLEMS, ...data.customProblems]);
        }
      })
      .catch(() => {
        setToken('');
        setUser(null);
      });
  }, [user]);

  const syncSchedule = (nextSchedule) => {
    setSchedule(nextSchedule);
    if (user && getToken()) {
      api.saveSchedule(nextSchedule).catch(console.error);
    }
  };

  const handleToggleSolve = (problemId) => {
    const todayISO = getTodayISO();
    const wasSolved = Boolean(progress[problemId]?.solved);
    const nextSolved = !wasSolved;

    setProgress((prev) => ({
      ...prev,
      [problemId]: {
        ...(prev[problemId] || {}),
        solved: nextSolved,
        solvedAt: nextSolved ? todayISO : null,
      },
    }));

    setActivityMap((prev) => {
      const cur = prev[todayISO] || { solved: 0, targetDone: false };
      const nextCount = Math.max(0, cur.solved + (nextSolved ? 1 : -1));
      return {
        ...prev,
        [todayISO]: { ...cur, solved: nextCount },
      };
    });

    if (user && getToken()) {
      api.toggleSolve(problemId, todayISO).catch(console.error);
    }
  };

  const handleToggleRevision = (problemId) => {
    setProgress((prev) => ({
      ...prev,
      [problemId]: {
        ...(prev[problemId] || {}),
        revision: !prev[problemId]?.revision,
      },
    }));

    if (user && getToken()) {
      api.toggleRevision(problemId).catch(console.error);
    }
  };

  const handleSaveNote = (problemId, notes) => {
    setProgress((prev) => ({
      ...prev,
      [problemId]: {
        ...(prev[problemId] || {}),
        notes,
      },
    }));

    if (user && getToken()) {
      api.saveNote(problemId, notes).catch(console.error);
    }
  };

  const handleToggleTodayTarget = (dateISO) => {
    setActivityMap((prev) => {
      const cur = prev[dateISO] || { solved: 0, targetDone: false };
      return {
        ...prev,
        [dateISO]: { ...cur, targetDone: !cur.targetDone },
      };
    });

    if (user && getToken()) {
      api.toggleTarget(dateISO).catch(console.error);
    }
  };

  const handleAddProblem = (prob) => {
    setProblems((prev) => [...prev, prob]);
    if (user && getToken()) {
      api.addCustomProblem(prob).catch(console.error);
    }
  };

  const handleUpdateTopic = (id, patch) => {
    const next = schedule.map((t) => (t.id === id ? { ...t, ...patch } : t));
    syncSchedule(next);
  };

  const handleMoveTopic = (index, dir) => {
    const next = [...schedule];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    syncSchedule(next.map((t, i) => ({ ...t, order: i + 1 })));
  };

  const handleDeleteTopic = (id) => {
    if (!window.confirm('Delete this topic from your schedule?')) return;
    const next = schedule
      .filter((t) => t.id !== id)
      .map((t, i) => ({ ...t, order: i + 1 }));
    syncSchedule(next);
  };

  const handleAddTopic = () => {
    const last = schedule[schedule.length - 1];
    const nextDate = last ? addDaysISO(last.endDate, 1) : getTodayISO();
    syncSchedule([
      ...schedule,
      {
        id: `topic-${Date.now()}`,
        order: schedule.length + 1,
        name: 'New Topic',
        startDate: nextDate,
        endDate: nextDate,
      },
    ]);
  };

  const handleShiftAllDates = (days) => {
    syncSchedule(
      schedule.map((t) => ({
        ...t,
        startDate: addDaysISO(t.startDate, days),
        endDate: addDaysISO(t.endDate, days),
      }))
    );
  };

  const handleResetSchedule = () => {
    if (
      !window.confirm(
        'Reset schedule back to your original handwritten 20-topic plan?'
      )
    ) {
      return;
    }
    syncSchedule(INITIAL_SCHEDULE);
  };

  const handleExport = () => {
    const payload = { schedule, problems, progress, activityMap };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `a2z-dsa-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.schedule) setSchedule(data.schedule);
        if (data.problems) setProblems(data.problems);
        if (data.progress) setProgress(data.progress);
        if (data.activityMap) setActivityMap(data.activityMap);
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div>
      {/* Top Navbar */}
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="brand" onClick={() => setTab('home')}>
            <img
              src="/logo.jpg"
              alt="A2Z DSA Arena"
              style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover' }}
            />
            <span>Striver A2Z Arena</span>
          </div>

          <nav className="nav-tabs">
            <button
              className={`nav-tab ${tab === 'home' ? 'active' : ''}`}
              onClick={() => setTab('home')}
            >
              <Home size={15} /> Home
            </button>
            <button
              className={`nav-tab ${tab === 'sheet' ? 'active' : ''}`}
              onClick={() => setTab('sheet')}
            >
              <BookOpen size={15} /> DSA Sheet
            </button>
            <button
              className={`nav-tab ${tab === 'schedule' ? 'active' : ''}`}
              onClick={() => setTab('schedule')}
            >
              <Calendar size={15} /> Schedule
            </button>
          </nav>

          <div className="nav-actions">
            <button
              className="icon-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title="Toggle Dark / Light Mode"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button className="icon-btn" onClick={handleExport} title="Export Backup">
              <Download size={15} />
            </button>

            <label className="icon-btn" title="Import Backup" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <input
                type="file"
                accept="application/json"
                onChange={handleImport}
                style={{ display: 'none' }}
              />
            </label>

            {user ? (
              <button
                className="icon-btn"
                onClick={() => {
                  setToken('');
                  setUser(null);
                }}
                title={`Signed in as ${user.email} (click to sign out)`}
              >
                <LogOut size={15} /> {user.name.split(' ')[0]}
              </button>
            ) : (
              <button
                className="btn-primary"
                style={{ padding: '8px 13px', fontSize: '0.84rem' }}
                onClick={() => setAuthOpen(true)}
              >
                <LogIn size={15} /> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Active View */}
      {tab === 'home' && (
        <LandingPage
          schedule={schedule}
          problems={problems}
          progress={progress}
          onNavigate={setTab}
          onOpenAuth={() => setAuthOpen(true)}
          user={user}
        />
      )}

      {tab === 'sheet' && (
        <SheetView
          schedule={schedule}
          problems={problems}
          progress={progress}
          activityMap={activityMap}
          onToggleSolve={handleToggleSolve}
          onToggleRevision={handleToggleRevision}
          onSaveNote={handleSaveNote}
          onToggleTodayTarget={handleToggleTodayTarget}
          onAddProblem={handleAddProblem}
        />
      )}

      {tab === 'schedule' && (
        <ScheduleView
          schedule={schedule}
          problems={problems}
          progress={progress}
          onUpdateTopic={handleUpdateTopic}
          onMoveTopic={handleMoveTopic}
          onDeleteTopic={handleDeleteTopic}
          onAddTopic={handleAddTopic}
          onShiftAllDates={handleShiftAllDates}
          onResetSchedule={handleResetSchedule}
        />
      )}

      {authOpen && (
        <AuthModal onClose={() => setAuthOpen(false)} onAuthSuccess={setUser} />
      )}
    </div>
  );
}
